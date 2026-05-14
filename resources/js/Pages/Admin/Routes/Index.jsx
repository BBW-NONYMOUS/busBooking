import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function RoutesIndex({ routes = [] }) {
    const destroyRoute = (routeRecord) => {
        router.delete(`/admin/routes/${routeRecord.id}`);
    };

    return (
        <>
            <Head title="Routes" />
            <AdminLayout>
                <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                        <h1 className="text-xl font-semibold text-slate-950">Routes</h1>
                        <Link href="/admin/routes/create" className="rounded-md bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600">
                            Add route
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-slate-100 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Route</th>
                                    <th className="px-5 py-3 font-semibold">Distance</th>
                                    <th className="px-5 py-3 font-semibold">Duration</th>
                                    <th className="px-5 py-3 font-semibold">Schedules</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                    <th className="px-5 py-3 font-semibold"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {routes.map((routeRecord) => (
                                    <tr key={routeRecord.id}>
                                        <td className="px-5 py-3 font-semibold text-slate-950">
                                            {routeRecord.origin} to {routeRecord.destination}
                                        </td>
                                        <td className="px-5 py-3">{routeRecord.distance_km || '-'}</td>
                                        <td className="px-5 py-3">{routeRecord.duration_minutes || '-'}</td>
                                        <td className="px-5 py-3">{routeRecord.schedules_count}</td>
                                        <td className="px-5 py-3 capitalize">{routeRecord.status}</td>
                                        <td className="px-5 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    href={`/admin/routes/${routeRecord.id}/edit`}
                                                    className="rounded-md border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-100"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="rounded-md border border-red-300 px-3 py-2 font-semibold text-red-700 hover:bg-red-50"
                                                    onClick={() => destroyRoute(routeRecord)}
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
