import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function BusesForm({ bus = null }) {
    const form = useForm({
        name: bus?.name || '',
        plate_number: bus?.plate_number || '',
        operator: bus?.operator || '',
        seat_count: bus?.seat_count || 40,
        status: bus?.status || 'active',
    });

    const submit = (event) => {
        event.preventDefault();
        bus ? form.put(`/admin/buses/${bus.id}`) : form.post('/admin/buses');
    };

    return (
        <>
            <Head title={bus ? 'Edit bus' : 'Add bus'} />
            <AdminLayout>
                <section className="max-w-2xl rounded-md border border-slate-200 bg-white p-5">
                    <h1 className="text-xl font-semibold text-slate-950">{bus ? 'Edit bus' : 'Add bus'}</h1>

                    <form className="mt-5 grid gap-4" onSubmit={submit}>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Name
                            <input
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                className="rounded-md border border-slate-300 px-3 py-2"
                            />
                            {form.errors.name && <span className="text-sm text-red-600">{form.errors.name}</span>}
                        </label>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Plate number
                            <input
                                value={form.data.plate_number}
                                onChange={(event) => form.setData('plate_number', event.target.value)}
                                className="rounded-md border border-slate-300 px-3 py-2"
                            />
                            {form.errors.plate_number && <span className="text-sm text-red-600">{form.errors.plate_number}</span>}
                        </label>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Operator
                            <input
                                value={form.data.operator}
                                onChange={(event) => form.setData('operator', event.target.value)}
                                className="rounded-md border border-slate-300 px-3 py-2"
                            />
                            {form.errors.operator && <span className="text-sm text-red-600">{form.errors.operator}</span>}
                        </label>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Seat count
                                <input
                                    value={form.data.seat_count}
                                    onChange={(event) => form.setData('seat_count', event.target.value)}
                                    type="number"
                                    min="1"
                                    max="80"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.seat_count && <span className="text-sm text-red-600">{form.errors.seat_count}</span>}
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
                                {form.errors.status && <span className="text-sm text-red-600">{form.errors.status}</span>}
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
                            <Link href="/admin/buses" className="rounded-md border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-100">
                                Cancel
                            </Link>
                        </div>
                    </form>
                </section>
            </AdminLayout>
        </>
    );
}
