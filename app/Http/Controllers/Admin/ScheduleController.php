<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bus;
use App\Models\BusRoute;
use App\Models\Schedule;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Schedules/Index', [
            'schedules' => Schedule::query()
                ->with([
                    'bus' => fn ($query) => $query->withCount('seats'),
                    'route',
                ])
                ->withCount(['bookings', 'seatReservations'])
                ->orderByDesc('departure_at')
                ->get()
                ->map(function (Schedule $schedule) {
                    $seatCount = (int) ($schedule->bus->seats_count ?? $schedule->bus->seats()->count());
                    $reservedSeats = min((int) $schedule->seat_reservations_count, $seatCount);

                    return [
                        'id' => $schedule->id,
                        'bus' => $schedule->bus->name,
                        'route' => $schedule->route->origin.' to '.$schedule->route->destination,
                        'departure_at' => $schedule->departure_at->toDateTimeString(),
                        'arrival_at' => $schedule->arrival_at?->toDateTimeString(),
                        'fare' => $schedule->fare,
                        'currency' => $schedule->currency,
                        'status' => $schedule->status,
                        'bookings_count' => $schedule->bookings_count,
                        'reserved_seats' => $reservedSeats,
                        'available_seats' => max(0, $seatCount - $reservedSeats),
                        'seat_count' => $seatCount,
                    ];
                }),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Schedules/Form', $this->formData());
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());
        $validated['currency'] = config('booking.currency', 'PHP');

        Schedule::create($validated);

        return redirect()->route('admin.schedules.index')->with('success', 'Schedule created.');
    }

    public function edit(Schedule $schedule): Response
    {
        return Inertia::render('Admin/Schedules/Form', [
            ...$this->formData(),
            'schedule' => $schedule,
        ]);
    }

    public function update(Request $request, Schedule $schedule): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        if ($schedule->bookings()->exists() && (int) $validated['bus_id'] !== $schedule->bus_id) {
            return back()->withErrors(['bus_id' => 'The bus cannot be changed after bookings exist.'])->withInput();
        }

        $schedule->update($validated);

        return redirect()->route('admin.schedules.index')->with('success', 'Schedule updated.');
    }

    public function destroy(Schedule $schedule): RedirectResponse
    {
        if ($schedule->bookings()->exists()) {
            return back()->withErrors(['schedule' => 'Schedules with bookings cannot be deleted.']);
        }

        $schedule->delete();

        return redirect()->route('admin.schedules.index')->with('success', 'Schedule deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function formData(): array
    {
        return [
            'schedule' => null,
            'buses' => Bus::query()
                ->where('status', 'active')
                ->orderBy('name')
                ->get(['id', 'name', 'plate_number', 'seat_count']),
            'routes' => BusRoute::query()
                ->where('status', 'active')
                ->orderBy('origin')
                ->orderBy('destination')
                ->get(['id', 'origin', 'destination']),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'bus_id' => ['required', Rule::exists('buses', 'id')],
            'route_id' => ['required', Rule::exists('routes', 'id')],
            'departure_at' => ['required', 'date'],
            'arrival_at' => ['nullable', 'date', 'after:departure_at'],
            'fare' => ['required', 'numeric', 'min:0.01', 'max:999999.99'],
            'status' => ['required', Rule::in(['scheduled', 'cancelled'])],
        ];
    }
}
