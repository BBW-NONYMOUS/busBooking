<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('buses', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('plate_number')->unique();
            $table->string('operator')->nullable();
            $table->unsignedSmallInteger('seat_count');
            $table->string('status')->default('active')->index();
            $table->timestamps();
        });

        Schema::create('routes', function (Blueprint $table) {
            $table->id();
            $table->string('origin')->index();
            $table->string('destination')->index();
            $table->decimal('distance_km', 8, 2)->nullable();
            $table->unsignedSmallInteger('duration_minutes')->nullable();
            $table->string('status')->default('active')->index();
            $table->timestamps();

            $table->unique(['origin', 'destination']);
        });

        Schema::create('seats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bus_id')->constrained()->cascadeOnDelete();
            $table->string('seat_number');
            $table->string('type')->default('standard');
            $table->timestamps();

            $table->unique(['bus_id', 'seat_number']);
        });

        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bus_id')->constrained()->restrictOnDelete();
            $table->foreignId('route_id')->constrained('routes')->restrictOnDelete();
            $table->dateTime('departure_at')->index();
            $table->dateTime('arrival_at')->nullable();
            $table->decimal('fare', 10, 2);
            $table->string('currency', 3)->default(config('booking.currency', 'PHP'));
            $table->string('status')->default('scheduled')->index();
            $table->timestamps();
        });

        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('schedule_id')->constrained()->restrictOnDelete();
            $table->string('reference')->unique();
            $table->string('status')->default('confirmed')->index();
            $table->decimal('total_amount', 10, 2);
            $table->string('currency', 3)->default(config('booking.currency', 'PHP'));
            $table->string('passenger_name');
            $table->string('passenger_email');
            $table->string('passenger_phone')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();
        });

        Schema::create('booking_seats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seat_id')->constrained()->restrictOnDelete();
            $table->string('seat_number');
            $table->decimal('fare', 10, 2);
            $table->timestamps();

            $table->unique(['booking_id', 'seat_id']);
        });

        Schema::create('seat_reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('schedule_id')->constrained()->cascadeOnDelete();
            $table->foreignId('seat_id')->constrained()->restrictOnDelete();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->timestamp('reserved_at');
            $table->timestamps();

            $table->unique(['schedule_id', 'seat_id']);
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->string('method');
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)->default(config('booking.currency', 'PHP'));
            $table->string('status')->default('paid')->index();
            $table->string('reference')->unique();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('seat_reservations');
        Schema::dropIfExists('booking_seats');
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('schedules');
        Schema::dropIfExists('seats');
        Schema::dropIfExists('routes');
        Schema::dropIfExists('buses');
    }
};
