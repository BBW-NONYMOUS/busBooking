import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function BusesIndex({ buses = [] }) {
    const destroyBus = (bus) => {
        router.delete(`/admin/buses/${bus.id}`);
    };

    return (
        <>
            <Head title="Buses" />
            <AdminLayout>
                <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                        <h1 className="text-xl font-semibold text-slate-950">Buses</h1>
                        <Link href="/admin/buses/create" className="rounded-md bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600">
                            Add bus
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-slate-100 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Bus</th>
                                    <th className="px-5 py-3 font-semibold">Plate</th>
                                    <th className="px-5 py-3 font-semibold">Seats</th>
                                    <th className="px-5 py-3 font-semibold">Schedules</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                    <th className="px-5 py-3 font-semibold"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {buses.map((bus) => (
                                    <tr key={bus.id}>
                                        <td className="px-5 py-3">
                                            <p className="font-semibold text-slate-950">{bus.name}</p>
                                            <p className="text-slate-500">{bus.operator || '-'}</p>
                                        </td>
                                        <td className="px-5 py-3">{bus.plate_number}</td>
                                        <td className="px-5 py-3">
                                            {bus.seats_count}/{bus.seat_count}
                                        </td>
                                        <td className="px-5 py-3">{bus.schedules_count}</td>
                                        <td className="px-5 py-3 capitalize">{bus.status}</td>
                                        <td className="px-5 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={`/admin/buses/${bus.id}/edit`}
                                                    className="rounded-md border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-100"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="rounded-md border border-red-300 px-3 py-2 font-semibold text-red-700 hover:bg-red-50"
                                                    onClick={() => destroyBus(bus)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </AdminLayout>
        </>
    );
}
