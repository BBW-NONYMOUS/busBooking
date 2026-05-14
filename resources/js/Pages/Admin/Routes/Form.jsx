import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function RoutesForm({ routeRecord = null }) {
    const form = useForm({
        origin: routeRecord?.origin || '',
        destination: routeRecord?.destination || '',
        distance_km: routeRecord?.distance_km || '',
        duration_minutes: routeRecord?.duration_minutes || '',
        status: routeRecord?.status || 'active',
    });

    const submit = (event) => {
        event.preventDefault();
        routeRecord ? form.put(`/admin/routes/${routeRecord.id}`) : form.post('/admin/routes');
    };

    return (
        <>
            <Head title={routeRecord ? 'Edit route' : 'Add route'} />
            <AdminLayout>
                <section className="max-w-2xl rounded-md border border-slate-200 bg-white p-5">
                    <h1 className="text-xl font-semibold text-slate-950">{routeRecord ? 'Edit route' : 'Add route'}</h1>

                    <form className="mt-5 grid gap-4" onSubmit={submit}>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Origin
                                <input
                                    value={form.data.origin}
                                    onChange={(event) => form.setData('origin', event.target.value)}
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.origin && <span className="text-sm text-red-600">{form.errors.origin}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Destination
                                <input
                                    value={form.data.destination}
                                    onChange={(event) => form.setData('destination', event.target.value)}
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.destination && <span className="text-sm text-red-600">{form.errors.destination}</span>}
                            </label>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Distance km
                                <input
                                    value={form.data.distance_km}
                                    onChange={(event) => form.setData('distance_km', event.target.value)}
                                    type="number"
                                    step="0.01"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.distance_km && <span className="text-sm text-red-600">{form.errors.distance_km}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Duration min
                                <input
                                    value={form.data.duration_minutes}
                                    onChange={(event) => form.setData('duration_minutes', event.target.value)}
                                    type="number"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.duration_minutes && <span className="text-sm text-red-600">{form.errors.duration_minutes}</span>}
                            </label>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Status
                                <select
                                    value={form.data.status}
                                    onChange={(event) => form.setData('status', event.target.value)}
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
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
                            <Link href="/admin/routes" className="rounded-md border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </section>
            </AdminLayout>
        </>
    );
}
