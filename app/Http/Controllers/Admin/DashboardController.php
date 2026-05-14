<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Bus;
use App\Models\BusRoute;
use App\Models\Schedule;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $revenueByDay = collect(range(6, 0))
            ->mapWithKeys(fn (int $daysAgo) => [now()->subDays($daysAgo)->toDateString() => 0])
            ->merge([now()->toDateString() => 0]);

        Booking::query()
            ->where('status', 'confirmed')
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->get(['created_at', 'total_amount'])
            ->groupBy(fn (Booking $booking) => $booking->created_at->toDateString())
            ->each(function ($bookings, string $date) use (&$revenueByDay) {
                $revenueByDay[$date] = (float) $bookings->sum('total_amount');
            });

        $statusCounts = Booking::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $scheduleCapacity = Schedule::query()
            ->with([
                'bus' => fn ($query) => $query->withCount('seats'),
                'route',
            ])
            ->withCount('seatReservations')
            ->futureScheduled()
            ->orderBy('departure_at')
            ->limit(6)
            ->get()
            ->map(function (Schedule $schedule) {
                $seatCount = (int) ($schedule->bus->seats_count ?? $schedule->bus->seats()->count());
                $reservedSeats = min((int) $schedule->seat_reservations_count, $seatCount);

                return [
                    'route' => $schedule->route->origin.' to '.$schedule->route->destination,
                    'reserved' => $reservedSeats,
                    'available' => max(0, $seatCount - $reservedSeats),
                    'capacity' => $seatCount,
                ];
            });

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'buses' => Bus::count(),
                'routes' => BusRoute::count(),
                'schedules' => Schedule::count(),
                'bookings' => Booking::count(),
                'users' => User::count(),
                'revenue' => Booking::where('status', 'confirmed')->sum('total_amount'),
            ],
            'recentBookings' => Booking::query()
                ->with(['user', 'schedule.route', 'schedule.bus', 'seats'])
                ->latest()
                ->limit(8)
                ->get()
                ->map(fn (Booking $booking) => [
                    'id' => $booking->id,
                    'reference' => $booking->reference,
                    'user' => $booking->user->name,
                    'route' => $booking->schedule->route->origin.' to '.$booking->schedule->route->destination,
                    'bus' => $booking->schedule->bus->name,
                    'status' => $booking->status,
                    'total_amount' => $booking->total_amount,
                    'currency' => $booking->currency,
                    'seat_count' => $booking->seats->count(),
                ]),
            'charts' => [
                'revenueByDay' => $revenueByDay
                    ->map(fn (float|int $amount, string $date) => [
                        'date' => $date,
                        'revenue' => $amount,
                    ])
                    ->values(),
                'bookingsByStatus' => collect(['confirmed', 'cancelled'])
                    ->map(fn (string $status) => [
                        'status' => $status,
                        'total' => (int) ($statusCounts[$status] ?? 0),
                    ]),
                'scheduleCapacity' => $scheduleCapacity,
            ],
        ]);
    }
}
