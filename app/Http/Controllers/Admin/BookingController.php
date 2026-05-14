<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Bookings/Index', [
            'bookings' => Booking::query()
                ->with(['user', 'schedule.route', 'schedule.bus', 'seats', 'payment'])
                ->latest()
                ->get()
                ->map(fn (Booking $booking) => $this->serializeBooking($booking)),
        ]);
    }

    public function show(Booking $booking): Response
    {
        $booking->load(['user', 'schedule.route', 'schedule.bus', 'seats', 'payment']);

        return Inertia::render('Admin/Bookings/Show', [
            'booking' => $this->serializeBooking($booking),
        ]);
    }

    public function cancel(Booking $booking): RedirectResponse
    {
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

        return redirect()->route('admin.bookings.show', $booking)->with('success', 'Booking cancelled.');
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
            'user' => [
                'id' => $booking->user->id,
                'name' => $booking->user->name,
                'email' => $booking->user->email,
            ],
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
}
