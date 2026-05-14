<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BusRoute;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RouteController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Routes/Index', [
            'routes' => BusRoute::query()
                ->withCount('schedules')
                ->orderBy('origin')
                ->orderBy('destination')
                ->get()
                ->map(fn (BusRoute $route) => [
                    'id' => $route->id,
                    'origin' => $route->origin,
                    'destination' => $route->destination,
                    'distance_km' => $route->distance_km,
                    'duration_minutes' => $route->duration_minutes,
                    'status' => $route->status,
                    'schedules_count' => $route->schedules_count,
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Routes/Form', [
            'routeRecord' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        BusRoute::create($request->validate($this->rules()));

        return redirect()->route('admin.routes.index')->with('success', 'Route created.');
    }

    public function edit(BusRoute $route): Response
    {
        return Inertia::render('Admin/Routes/Form', [
            'routeRecord' => $route,
        ]);
    }

    public function update(Request $request, BusRoute $route): RedirectResponse
    {
        $route->update($request->validate($this->rules($route)));

        return redirect()->route('admin.routes.index')->with('success', 'Route updated.');
    }

    public function destroy(BusRoute $route): RedirectResponse
    {
        if ($route->schedules()->exists()) {
            return back()->withErrors(['route' => 'Routes with schedules cannot be deleted.']);
        }

        $route->delete();

        return redirect()->route('admin.routes.index')->with('success', 'Route deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?BusRoute $route = null): array
    {
        return [
            'origin' => [
                'required',
                'string',
                'max:255',
                Rule::unique('routes', 'origin')->where(fn ($query) => $query->where('destination', request('destination')))->ignore($route),
            ],
            'destination' => ['required', 'string', 'max:255'],
            'distance_km' => ['nullable', 'numeric', 'min:0', 'max:999999.99'],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:1440'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}
