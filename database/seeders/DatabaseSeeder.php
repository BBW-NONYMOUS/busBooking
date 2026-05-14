<?php

namespace Database\Seeders;

use App\Models\Bus;
use App\Models\BusRoute;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('password'),
                'role' => 'admin',
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => Hash::make('password'),
                'role' => 'passenger',
            ],
        );

        $bus = Bus::query()->updateOrCreate(
            ['plate_number' => 'BB-1001'],
            [
                'name' => 'Express 1001',
                'operator' => 'CityLine',
                'seat_count' => 40,
                'status' => 'active',
            ],
        );

        for ($seatNumber = $bus->seats()->count() + 1; $seatNumber <= $bus->seat_count; $seatNumber++) {
            $bus->seats()->create([
                'seat_number' => 'S'.str_pad((string) $seatNumber, 2, '0', STR_PAD_LEFT),
                'type' => 'standard',
            ]);
        }

        $route = BusRoute::query()->updateOrCreate(
            ['origin' => 'Boston', 'destination' => 'New York'],
            [
                'distance_km' => 346,
                'duration_minutes' => 270,
                'status' => 'active',
            ],
        );

        Schedule::query()->firstOrCreate(
            [
                'bus_id' => $bus->id,
                'route_id' => $route->id,
                'departure_at' => now()->addDays(3)->setTime(9, 0),
            ],
            [
                'arrival_at' => now()->addDays(3)->setTime(13, 30),
                'fare' => 45,
                'currency' => config('booking.currency', 'PHP'),
                'status' => 'scheduled',
            ],
        );
    }
}
