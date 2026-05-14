<?php

namespace App\Http\Controllers;

use App\Models\BusRoute;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'origin' => ['nullable', 'string', 'max:255'],
            'destination' => ['nullable', 'string', 'max:255'],
            'date' => ['nullable', 'date'],
        ]);

        $filters = [
            'origin' => trim($filters['origin'] ?? ''),
            'destination' => trim($filters['destination'] ?? ''),
            'date' => $filters['date'] ?? '',
        ];

        $schedules = Schedule::query()
            ->with([
                'bus' => fn ($query) => $query->withCount('seats'),
                'route',
            ])
            ->withCount('seatReservations')
            ->futureScheduled()
            ->when($filters['date'] !== '', fn ($query) => $query->whereDate('departure_at', $filters['date']))
            ->whereHas('route', function ($query) use ($filters) {
                $query->where('status', 'active')
                    ->when($filters['origin'] !== '', function ($query) use ($filters) {
                        $query->whereRaw('LOWER(origin) = ?', [mb_strtolower($filters['origin'])]);
                    })
                    ->when($filters['destination'] !== '', function ($query) use ($filters) {
                        $query->whereRaw('LOWER(destination) = ?', [mb_strtolower($filters['destination'])]);
                    });
            })
            ->whereHas('bus', fn ($query) => $query->where('status', 'active'))
            ->orderBy('departure_at')
            ->get()
            ->map(fn (Schedule $schedule) => $this->serializeSchedule($schedule))
            ->filter(fn (array $schedule) => $schedule['available_seats'] > 0)
            ->values();

        return Inertia::render('Home', [
            'filters' => [
                'origin' => $filters['origin'],
                'destination' => $filters['destination'],
                'date' => $filters['date'],
            ],
            'origins' => BusRoute::query()->where('status', 'active')->distinct()->orderBy('origin')->pluck('origin'),
            'destinations' => BusRoute::query()->where('status', 'active')->distinct()->orderBy('destination')->pluck('destination'),
            'schedules' => $schedules,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeSchedule(Schedule $schedule): array
    {
        $reservedSeats = (int) ($schedule->seat_reservations_count ?? 0);
        $seatCount = (int) ($schedule->bus->seats_count ?? $schedule->bus->seats()->count());
        $reservedSeats = min($reservedSeats, $seatCount);

        return [
            'id' => $schedule->id,
            'origin' => $schedule->route->origin,
            'destination' => $schedule->route->destination,
            'bus' => $schedule->bus->name,
            'operator' => $schedule->bus->operator,
            'departure_at' => $schedule->departure_at->toDateTimeString(),
            'arrival_at' => $schedule->arrival_at?->toDateTimeString(),
            'fare' => $schedule->fare,
            'currency' => $schedule->currency,
            'seat_count' => $seatCount,
            'reserved_seats' => $reservedSeats,
            'available_seats' => max(0, $seatCount - $reservedSeats),
        ];
    }
}
