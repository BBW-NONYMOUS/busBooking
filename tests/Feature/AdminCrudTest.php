<?php

namespace Tests\Feature;

use App\Models\Bus;
use App\Models\BusRoute;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_bus_route_and_schedule(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post('/admin/buses', [
                'name' => 'North Runner',
                'plate_number' => 'NR-100',
                'operator' => 'North Transit',
                'seat_count' => 8,
                'status' => 'active',
            ])
            ->assertRedirect('/admin/buses');

        $bus = Bus::query()->firstOrFail();
        $this->assertSame(8, $bus->seats()->count());

        $this->actingAs($admin)
            ->post('/admin/routes', [
                'origin' => 'Boston',
                'destination' => 'New York',
                'distance_km' => 346,
                'duration_minutes' => 270,
                'status' => 'active',
            ])
            ->assertRedirect('/admin/routes');

        $route = BusRoute::query()->firstOrFail();

        $this->actingAs($admin)
            ->post('/admin/schedules', [
                'bus_id' => $bus->id,
                'route_id' => $route->id,
                'departure_at' => now()->addDays(2)->format('Y-m-d H:i:s'),
                'arrival_at' => now()->addDays(2)->addHours(4)->format('Y-m-d H:i:s'),
                'fare' => 42.50,
                'status' => 'scheduled',
            ])
            ->assertRedirect('/admin/schedules');

        $this->assertDatabaseHas('schedules', [
            'bus_id' => $bus->id,
            'route_id' => $route->id,
            'status' => 'scheduled',
            'currency' => 'PHP',
        ]);
    }
}
