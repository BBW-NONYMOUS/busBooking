<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Bus;
use App\Models\BusRoute;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookingFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_passenger_can_search_available_schedules(): void
    {
        $schedule = $this->createSchedule();

        $this->get('/?origin=Boston&destination=New York&date='.$schedule->departure_at->toDateString())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('schedules', 1)
                ->where('schedules.0.available_seats', 4));
    }

    public function test_future_schedules_are_shown_without_search_filters(): void
    {
        $this->createSchedule();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('schedules', 1)
                ->where('schedules.0.origin', 'Boston')
                ->where('schedules.0.destination', 'New York'));
    }

    public function test_schedule_search_ignores_case_and_extra_spaces(): void
    {
        $schedule = $this->createSchedule();

        $this->get('/?origin=%20boston%20&destination=new%20york&date='.$schedule->departure_at->toDateString())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('schedules', 1)
                ->where('schedules.0.available_seats', 4));
    }

    public function test_fully_reserved_schedule_is_not_returned_as_available(): void
    {
        $user = User::factory()->create();
        $schedule = $this->createSchedule();
        $seatIds = $schedule->bus->seats()->pluck('id')->all();

        $this->actingAs($user)
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => $seatIds,
                'payment_method' => 'card',
            ])
            ->assertRedirect();

        $this->get('/?origin=Boston&destination=New York&date='.$schedule->departure_at->toDateString())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('schedules', 0));
    }

    public function test_schedule_availability_decreases_after_user_books_seats(): void
    {
        $user = User::factory()->create();
        $schedule = $this->createSchedule();
        $seatIds = $schedule->bus->seats()->limit(2)->pluck('id')->all();

        $this->actingAs($user)
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => $seatIds,
                'payment_method' => 'card',
            ])
            ->assertRedirect();

        $this->get('/?origin=Boston&destination=New York&date='.$schedule->departure_at->toDateString())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->where('schedules.0.reserved_seats', 2)
                ->where('schedules.0.available_seats', 2));
    }

    public function test_schedule_availability_uses_actual_selectable_seats(): void
    {
        $schedule = $this->createSchedule();
        $schedule->bus->update(['seat_count' => 10]);

        $this->get('/?origin=Boston&destination=New York&date='.$schedule->departure_at->toDateString())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->where('schedules.0.seat_count', 4)
                ->where('schedules.0.available_seats', 4));
    }

    public function test_passenger_can_book_selected_seats(): void
    {
        $user = User::factory()->create();
        $schedule = $this->createSchedule();
        $seatIds = $schedule->bus->seats()->limit(2)->pluck('id')->all();

        $this->actingAs($user)
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => $seatIds,
                'payment_method' => 'card',
                'passenger_phone' => '555-0101',
            ])
            ->assertRedirect();

        $booking = Booking::query()->firstOrFail();

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'user_id' => $user->id,
            'status' => 'confirmed',
            'total_amount' => 60,
        ]);
        $this->assertDatabaseCount('booking_seats', 2);
        $this->assertDatabaseCount('seat_reservations', 2);
        $this->assertDatabaseHas('payments', [
            'booking_id' => $booking->id,
            'method' => 'card',
            'status' => 'paid',
        ]);
    }

    public function test_booked_seat_cannot_be_booked_again(): void
    {
        $schedule = $this->createSchedule();
        $seatId = $schedule->bus->seats()->firstOrFail()->id;

        $this->actingAs(User::factory()->create())
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => [$seatId],
                'payment_method' => 'card',
            ])
            ->assertRedirect();

        $this->actingAs(User::factory()->create())
            ->from(route('schedules.show', $schedule))
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => [$seatId],
                'payment_method' => 'card',
            ])
            ->assertRedirect(route('schedules.show', $schedule))
            ->assertSessionHasErrors('seat_ids');

        $this->assertDatabaseCount('seat_reservations', 1);
    }

    public function test_cancelling_a_booking_releases_reserved_seats(): void
    {
        $user = User::factory()->create();
        $schedule = $this->createSchedule();
        $seatId = $schedule->bus->seats()->firstOrFail()->id;

        $this->actingAs($user)
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => [$seatId],
                'payment_method' => 'mobile_wallet',
            ])
            ->assertRedirect();

        $booking = Booking::query()->firstOrFail();

        $this->actingAs($user)
            ->patch(route('bookings.cancel', $booking))
            ->assertRedirect(route('bookings.show', $booking));

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'cancelled',
        ]);
        $this->assertDatabaseMissing('seat_reservations', [
            'booking_id' => $booking->id,
        ]);
        $this->assertDatabaseHas('payments', [
            'booking_id' => $booking->id,
            'status' => 'refunded',
        ]);
    }

    public function test_passenger_can_view_their_printable_ticket(): void
    {
        $user = User::factory()->create();
        $schedule = $this->createSchedule();
        $seatId = $schedule->bus->seats()->firstOrFail()->id;

        $this->actingAs($user)
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => [$seatId],
                'payment_method' => 'card',
                'passenger_phone' => '555-0101',
            ])
            ->assertRedirect();

        $booking = Booking::query()->firstOrFail();

        $this->actingAs($user)
            ->get(route('bookings.ticket', $booking))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Bookings/Ticket')
                ->where('booking.reference', $booking->reference)
                ->where('booking.passenger_phone', '555-0101')
                ->where('booking.seats.0.seat_number', 'S01')
                ->has('issued_at'));
    }

    public function test_passenger_cannot_view_another_passengers_ticket(): void
    {
        $owner = User::factory()->create();
        $schedule = $this->createSchedule();
        $seatId = $schedule->bus->seats()->firstOrFail()->id;

        $this->actingAs($owner)
            ->post(route('bookings.store', $schedule), [
                'seat_ids' => [$seatId],
                'payment_method' => 'card',
            ])
            ->assertRedirect();

        $booking = Booking::query()->firstOrFail();

        $this->actingAs(User::factory()->create())
            ->get(route('bookings.ticket', $booking))
            ->assertForbidden();
    }

    private function createSchedule(): Schedule
    {
        $bus = Bus::create([
            'name' => 'Express Test',
            'plate_number' => 'TEST-100',
            'operator' => 'CityLine',
            'seat_count' => 4,
            'status' => 'active',
        ]);

        foreach (range(1, 4) as $number) {
            $bus->seats()->create([
                'seat_number' => 'S'.str_pad((string) $number, 2, '0', STR_PAD_LEFT),
                'type' => 'standard',
            ]);
        }

        $route = BusRoute::create([
            'origin' => 'Boston',
            'destination' => 'New York',
            'distance_km' => 346,
            'duration_minutes' => 270,
            'status' => 'active',
        ]);

        return Schedule::create([
            'bus_id' => $bus->id,
            'route_id' => $route->id,
            'departure_at' => now()->addDays(5)->setTime(9, 0),
            'arrival_at' => now()->addDays(5)->setTime(13, 30),
            'fare' => 30,
            'currency' => 'PHP',
            'status' => 'scheduled',
        ])->load('bus');
    }
}
