<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bus;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BusController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Buses/Index', [
            'buses' => Bus::query()
                ->withCount(['seats', 'schedules'])
                ->orderBy('name')
                ->get()
                ->map(fn (Bus $bus) => [
                    'id' => $bus->id,
                    'name' => $bus->name,
                    'plate_number' => $bus->plate_number,
                    'operator' => $bus->operator,
                    'seat_count' => $bus->seat_count,
                    'status' => $bus->status,
                    'seats_count' => $bus->seats_count,
                    'schedules_count' => $bus->schedules_count,
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Buses/Form', [
            'bus' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate($this->rules());

        $bus = Bus::create($validated);
        $this->createMissingSeats($bus, (int) $validated['seat_count']);

        return redirect()->route('admin.buses.index')->with('success', 'Bus created.');
    }

    public function edit(Bus $bus): Response
    {
        return Inertia::render('Admin/Buses/Form', [
            'bus' => $bus,
        ]);
    }

    public function update(Request $request, Bus $bus): RedirectResponse
    {
        $validated = $request->validate($this->rules($bus));

        if ((int) $validated['seat_count'] < $bus->seats()->count()) {
            return back()->withErrors(['seat_count' => 'Seat count can only be increased after a bus is created.'])->withInput();
        }

        $bus->update($validated);
        $this->createMissingSeats($bus, (int) $validated['seat_count']);

        return redirect()->route('admin.buses.index')->with('success', 'Bus updated.');
    }

    public function destroy(Bus $bus): RedirectResponse
    {
        if ($bus->schedules()->exists()) {
            return back()->withErrors(['bus' => 'Buses with schedules cannot be deleted.']);
        }

        $bus->delete();

        return redirect()->route('admin.buses.index')->with('success', 'Bus deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Bus $bus = null): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'plate_number' => ['required', 'string', 'max:50', Rule::unique('buses', 'plate_number')->ignore($bus)],
            'operator' => ['nullable', 'string', 'max:255'],
            'seat_count' => ['required', 'integer', 'min:1', 'max:80'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }

    private function createMissingSeats(Bus $bus, int $targetSeatCount): void
    {
        $existing = $bus->seats()->count();

        for ($seatNumber = $existing + 1; $seatNumber <= $targetSeatCount; $seatNumber++) {
            $bus->seats()->create([
                'seat_number' => 'S'.str_pad((string) $seatNumber, 2, '0', STR_PAD_LEFT),
                'type' => 'standard',
            ]);
        }
    }
}
