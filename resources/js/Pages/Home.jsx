import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../Layouts/AppLayout.jsx';
import { Badge } from '../Components/ui/badge.jsx';
import { Button } from '../Components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../Components/ui/card.jsx';

export default function Home({ filters = {}, origins = [], destinations = [], schedules = [] }) {
    const form = useForm({
        origin: filters.origin || '',
        destination: filters.destination || '',
        date: filters.date || '',
    });

    const search = (event) => {
        event.preventDefault();

        form.get('/', {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Search buses" />
            <AppLayout>
                <div className="grid gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl">Search buses</CardTitle>
                        </CardHeader>

                        <CardContent>
                        <form className="grid gap-4 md:grid-cols-[1fr_1fr_180px_auto]" onSubmit={search}>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Origin
                                <input
                                    value={form.data.origin}
                                    onChange={(event) => form.setData('origin', event.target.value)}
                                    list="origins"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                <datalist id="origins">
                                    {origins.map((origin) => (
                                        <option key={origin} value={origin} />
                                    ))}
                                </datalist>
                                {form.errors.origin && <span className="text-sm text-red-600">{form.errors.origin}</span>}
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Destination
                                <input
                                    value={form.data.destination}
                                    onChange={(event) => form.setData('destination', event.target.value)}
                                    list="destinations"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                <datalist id="destinations">
                                    {destinations.map((destination) => (
                                        <option key={destination} value={destination} />
                                    ))}
                                </datalist>
                                {form.errors.destination && <span className="text-sm text-red-600">{form.errors.destination}</span>}
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Date
                                <input
                                    value={form.data.date}
                                    onChange={(event) => form.setData('date', event.target.value)}
                                    type="date"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.date && <span className="text-sm text-red-600">{form.errors.date}</span>}
                            </label>

                            <div className="flex items-end">
                                <Button
                                    type="submit"
                                    className="w-full rounded-md bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-600"
                                    disabled={form.processing}
                                >
                                    Search
                                </Button>
                            </div>
                        </form>
                        </CardContent>
                    </Card>

                    <Card className="overflow-hidden">
                        <CardHeader className="border-b border-slate-200">
                            <CardTitle>Available schedules</CardTitle>
                        </CardHeader>

                        {schedules.length === 0 ? (
                            <div className="px-5 py-8 text-sm text-slate-600">No schedules found.</div>
                        ) : (
                            <div className="divide-y divide-slate-200">
                                {schedules.map((schedule) => (
                                    <div
                                        key={schedule.id}
                                        className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_170px_140px_auto] md:items-center"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-950">
                                                {schedule.origin} to {schedule.destination}
                                            </p>
                                            <p className="mt-1 text-sm text-slate-600">
                                                {schedule.bus}
                                                {schedule.operator && <span>, {schedule.operator}</span>}
                                            </p>
                                        </div>
                                        <div className="text-sm">
                                            <p className="font-medium text-slate-800">{schedule.departure_at}</p>
                                            <p className="text-slate-500">Departure</p>
                                        </div>
                                        <div className="text-sm">
                                            <p className="font-semibold text-slate-950">
                                                {schedule.currency} {schedule.fare}
                                            </p>
                                            <Badge variant={schedule.available_seats > 5 ? 'success' : 'warning'}>
                                                {schedule.available_seats} seats left
                                            </Badge>
                                        </div>
                                        <Button
                                            as={Link}
                                            href={`/schedules/${schedule.id}`}
                                            variant="secondary"
                                        >
                                            Select seats
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </div>
            </AppLayout>
        </>
    );
}
