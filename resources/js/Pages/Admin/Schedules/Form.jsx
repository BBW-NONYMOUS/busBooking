import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

const toLocalDateTime = (value) => (value ? value.replace(' ', 'T').slice(0, 16) : '');

export default function SchedulesForm({ schedule = null, buses = [], routes = [] }) {
    const form = useForm({
        bus_id: schedule?.bus_id || '',
        route_id: schedule?.route_id || '',
        departure_at: toLocalDateTime(schedule?.departure_at || ''),
        arrival_at: toLocalDateTime(schedule?.arrival_at || ''),
        fare: schedule?.fare || '',
        status: schedule?.status || 'scheduled',
    });

    const submit = (event) => {
        event.preventDefault();
        schedule ? form.put(`/admin/schedules/${schedule.id}`) : form.post('/admin/schedules');
    };

    return (
        <>
            <Head title={schedule ? 'Edit schedule' : 'Add schedule'} />
            <AdminLayout>
                <section className="max-w-3xl rounded-md border border-slate-200 bg-white p-5">
                    <h1 className="text-xl font-semibold text-slate-950">{schedule ? 'Edit schedule' : 'Add schedule'}</h1>

                    <form className="mt-5 grid gap-4" onSubmit={submit}>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Bus
                                <select
                                    value={form.data.bus_id}
                                    onChange={(event) => form.setData('bus_id', event.target.value)}
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                >
                                    <option value="">Select bus</option>
                                    {buses.map((bus) => (
                                        <option key={bus.id} value={bus.id}>
                                            {bus.name} ({bus.plate_number})
                                        </option>
                                    ))}
                                </select>
                                {form.errors.bus_id && <span className="text-sm text-red-600">{form.errors.bus_id}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Route
                                <select
                                    value={form.data.route_id}
                                    onChange={(event) => form.setData('route_id', event.target.value)}
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                >
                                    <option value="">Select route</option>
                                    {routes.map((routeRecord) => (
                                        <option key={routeRecord.id} value={routeRecord.id}>
                                            {routeRecord.origin} to {routeRecord.destination}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.route_id && <span className="text-sm text-red-600">{form.errors.route_id}</span>}
                            </label>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Departure
                                <input
                                    value={form.data.departure_at}
                                    onChange={(event) => form.setData('departure_at', event.target.value)}
                                    type="datetime-local"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.departure_at && <span className="text-sm text-red-600">{form.errors.departure_at}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Arrival
                                <input
                                    value={form.data.arrival_at}
                                    onChange={(event) => form.setData('arrival_at', event.target.value)}
                                    type="datetime-local"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.arrival_at && <span className="text-sm text-red-600">{form.errors.arrival_at}</span>}
                            </label>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Fare
                                <input
                                    value={form.data.fare}
                                    onChange={(event) => form.setData('fare', event.target.value)}
                                    type="number"
                                    step="0.01"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.fare && <span className="text-sm text-red-600">{form.errors.fare}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Status
                                <select
                                    value={form.data.status}
                                    onChange={(event) => form.setData('status', event.target.value)}
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                >
                                    <option value="scheduled">Scheduled</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </label>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                className="rounded-md bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-600"
                                disabled={form.processing}
                            >
                                Save
                            </button>
                            <Link href="/admin/schedules" className="rounded-md border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </section>
            </AdminLayout>
        </>
    );
}
