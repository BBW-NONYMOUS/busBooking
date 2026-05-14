<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use App\Models\Schedule;
use App\Models\Seat;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request): Response
    {
        $bookings = Booking::query()
            ->where('user_id', $request->user()->id)
            ->with(['schedule.route', 'schedule.bus', 'seats', 'payment'])
            ->latest()
            ->get()
            ->map(fn (Booking $booking) => $this->serializeBooking($booking));

        return Inertia::render('Bookings/Index', [
            'bookings' => $bookings,
        ]);
    }

    public function show(Request $request, Booking $booking): Response
    {
        abort_if($booking->user_id !== $request->user()->id, 403);

        $booking->load(['schedule.route', 'schedule.bus', 'seats', 'payment']);

        return Inertia::render('Bookings/Show', [
            'booking' => $this->serializeBooking($booking),
        ]);
    }

    public function ticket(Request $request, Booking $booking): Response
    {
        abort_if($booking->user_id !== $request->user()->id, 403);

        $booking->load(['schedule.route', 'schedule.bus', 'seats', 'payment']);

        return Inertia::render('Bookings/Ticket', [
            'booking' => $this->serializeBooking($booking),
            'issued_at' => now()->toDateTimeString(),
        ]);
    }

    public function store(Request $request, Schedule $schedule): RedirectResponse
    {
        $validated = $request->validate([
            'seat_ids' => ['required', 'array', 'min:1'],
            'seat_ids.*' => [
                'integer',
                Rule::exists('seats', 'id')->where('bus_id', $schedule->bus_id),
            ],
            'payment_method' => ['required', Rule::in(['card', 'mobile_wallet', 'cash'])],
            'passenger_phone' => ['nullable', 'string', 'max:30'],
        ]);

        $seatIds = collect($validated['seat_ids'])->unique()->values();

        try {
            $booking = DB::transaction(function () use ($request, $schedule, $validated, $seatIds) {
                $lockedSchedule = Schedule::query()
                    ->whereKey($schedule->id)
                    ->with('bus')
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($lockedSchedule->status !== 'scheduled' || $lockedSchedule->departure_at->isPast()) {
                    return back()->withErrors(['schedule' => 'This schedule is no longer available.']);
                }

                $seatCapacity = $lockedSchedule->bus->seats()->count();
                $reservedSeatCount = DB::table('seat_reservations')
                    ->where('schedule_id', $lockedSchedule->id)
                    ->count();
                $availableSeatCount = max(0, $seatCapacity - min($reservedSeatCount, $seatCapacity));

                if ($seatIds->count() > $availableSeatCount) {
                    return back()
                        ->withErrors(['seat_ids' => "Only {$availableSeatCount} seats are available for this schedule."])
                        ->withInput();
                }

                $alreadyReserved = DB::table('seat_reservations')
                    ->where('schedule_id', $lockedSchedule->id)
                    ->whereIn('seat_id', $seatIds)
                    ->exists();

                if ($alreadyReserved) {
                    return back()->withErrors(['seat_ids' => 'One or more selected seats are no longer available.'])->withInput();
                }

                $seats = Seat::query()
                    ->where('bus_id', $lockedSchedule->bus_id)
                    ->whereIn('id', $seatIds)
                    ->orderBy('seat_number')
                    ->get();

                if ($seats->count() !== $seatIds->count()) {
                    return back()->withErrors(['seat_ids' => 'Select valid seats for this bus.'])->withInput();
                }

                $booking = Booking::create([
                    'user_id' => $request->user()->id,
                    'schedule_id' => $lockedSchedule->id,
                    'reference' => $this->makeReference('BB', Booking::class),
                    'status' => 'confirmed',
                    'total_amount' => $seats->count() * $lockedSchedule->fare,
                    'currency' => $lockedSchedule->currency,
                    'passenger_name' => $request->user()->name,
                    'passenger_email' => $request->user()->email,
                    'passenger_phone' => $validated['passenger_phone'] ?? null,
                ]);

                foreach ($seats as $seat) {
                    $booking->seats()->create([
                        'seat_id' => $seat->id,
                        'seat_number' => $seat->seat_number,
                        'fare' => $lockedSchedule->fare,
                    ]);

                    $booking->reservations()->create([
                        'schedule_id' => $lockedSchedule->id,
                        'seat_id' => $seat->id,
                        'reserved_at' => now(),
                    ]);
                }

                $booking->payment()->create([
                    'method' => $validated['payment_method'],
                    'amount' => $booking->total_amount,
                    'currency' => $booking->currency,
                    'status' => 'paid',
                    'reference' => $this->makeReference('PAY', Payment::class),
                    'paid_at' => now(),
                ]);

                return $booking;
            });
        } catch (QueryException) {
            return back()->withErrors(['seat_ids' => 'One or more selected seats are no longer available.'])->withInput();
        }

        if ($booking instanceof RedirectResponse) {
            return $booking;
        }

        return redirect()->route('bookings.show', $booking)->with('success', 'Booking confirmed.');
    }

    public function cancel(Request $request, Booking $booking): RedirectResponse
    {
        abort_if($booking->user_id !== $request->user()->id, 403);

        $booking->load(['schedule', 'payment']);

        if (! $booking->isCancellable()) {
            return back()->withErrors(['booking' => 'Only future confirmed bookings can be cancelled.']);
        }

        DB::transaction(function () use ($booking) {
            $booking->update([
                'status' => 'cancelled',
                'cancelled_at' => now(),
            ]);

            $booking->reservations()->delete();

            $booking->payment?->update([
                'status' => 'refunded',
            ]);
        });

        return redirect()->route('bookings.show', $booking)->with('success', 'Booking cancelled.');
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeBooking(Booking $booking): array
    {
        return [
            'id' => $booking->id,
            'reference' => $booking->reference,
            'status' => $booking->status,
            'total_amount' => $booking->total_amount,
            'currency' => $booking->currency,
            'passenger_name' => $booking->passenger_name,
            'passenger_email' => $booking->passenger_email,
            'passenger_phone' => $booking->passenger_phone,
            'cancelled_at' => $booking->cancelled_at?->toDateTimeString(),
            'can_cancel' => $booking->isCancellable(),
            'schedule' => [
                'id' => $booking->schedule->id,
                'origin' => $booking->schedule->route->origin,
                'destination' => $booking->schedule->route->destination,
                'bus' => $booking->schedule->bus->name,
                'departure_at' => $booking->schedule->departure_at->toDateTimeString(),
                'arrival_at' => $booking->schedule->arrival_at?->toDateTimeString(),
            ],
            'seats' => $booking->seats->map(fn ($seat) => [
                'seat_number' => $seat->seat_number,
                'fare' => $seat->fare,
            ]),
            'payment' => $booking->payment ? [
                'method' => $booking->payment->method,
                'status' => $booking->payment->status,
                'reference' => $booking->payment->reference,
                'paid_at' => $booking->payment->paid_at?->toDateTimeString(),
            ] : null,
        ];
    }

    private function makeReference(string $prefix, string $modelClass): string
    {
        do {
            $reference = $prefix.'-'.now()->format('Ymd').'-'.Str::upper(Str::random(8));
        } while ($modelClass::query()->where('reference', $reference)->exists());

        return $reference;
    }
}
