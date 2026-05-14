import { Head, Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function AdminBookingsIndex({ bookings = [] }) {
    return (
        <>
            <Head title="Booking records" />
            <AdminLayout>
                <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-5 py-4">
                        <h1 className="text-xl font-semibold text-slate-950">Booking records</h1>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">
                            <thead className="bg-slate-100 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Reference</th>
                                    <th className="px-5 py-3 font-semibold">Passenger</th>
                                    <th className="px-5 py-3 font-semibold">Route</th>
                                    <th className="px-5 py-3 font-semibold">Amount</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                    <th className="px-5 py-3 font-semibold"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {bookings.map((booking) => (
                                    <tr key={booking.id}>
                                        <td className="px-5 py-3 font-semibold text-slate-950">{booking.reference}</td>
                                        <td className="px-5 py-3">{booking.passenger_name}</td>
                                        <td className="px-5 py-3">
                                            {booking.schedule.origin} to {booking.schedule.destination}
                                        </td>
                                        <td className="px-5 py-3">
                                            {booking.currency} {booking.total_amount}
                                        </td>
                                        <td className="px-5 py-3 capitalize">{booking.status}</td>
                                        <td className="px-5 py-3 text-right">
                                            <Link
                                                href={`/admin/bookings/${booking.id}`}
                                                className="rounded-md border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-100"
                                            >
                                                View
                                            </Link>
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
