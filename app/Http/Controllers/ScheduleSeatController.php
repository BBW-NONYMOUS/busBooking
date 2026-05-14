<?php

namespace App\Http\Controllers;

use App\Models\Schedule;
use Inertia\Inertia;
use Inertia\Response;

class ScheduleSeatController extends Controller
{
    public function show(Schedule $schedule): Response
    {
        $schedule->load([
            'bus.seats' => fn ($query) => $query->orderBy('seat_number'),
            'route',
            'seatReservations',
        ])->loadCount('seatReservations');

        $reservedSeatIds = $schedule->seatReservations->pluck('seat_id')->all();
        $seatCount = $schedule->bus->seats->count();
        $reservedSeats = min((int) $schedule->seat_reservations_count, $seatCount);

        return Inertia::render('Schedules/Show', [
            'schedule' => [
                'id' => $schedule->id,
                'origin' => $schedule->route->origin,
                'destination' => $schedule->route->destination,
                'bus' => $schedule->bus->name,
                'operator' => $schedule->bus->operator,
                'departure_at' => $schedule->departure_at->toDateTimeString(),
                'arrival_at' => $schedule->arrival_at?->toDateTimeString(),
                'fare' => $schedule->fare,
                'currency' => $schedule->currency,
                'status' => $schedule->status,
                'seat_count' => $seatCount,
                'reserved_seats' => $reservedSeats,
                'available_seats' => max(0, $seatCount - $reservedSeats),
            ],
            'seats' => $schedule->bus->seats->map(fn ($seat) => [
                'id' => $seat->id,
                'seat_number' => $seat->seat_number,
                'reserved' => in_array($seat->id, $reservedSeatIds, true),
            ]),
        ]);
    }
}
