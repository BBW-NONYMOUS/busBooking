import { Head, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function AdminBookingShow({ booking }) {
    const cancelBooking = () => {
        router.patch(`/admin/bookings/${booking.id}/cancel`);
    };

    return (
        <>
            <Head title={booking.reference} />
            <AdminLayout>
                <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
                    <section className="rounded-md border border-slate-200 bg-white p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                            <div>
                                <h1 className="text-2xl font-semibold text-slate-950">{booking.reference}</h1>
                                <p className="mt-1 text-sm capitalize text-slate-600">{booking.status}</p>
                            </div>
                            {booking.can_cancel && (
                                <button
                                    type="button"
                                    className="rounded-md border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                                    onClick={cancelBooking}
                                >
                                    Cancel booking
                                </button>
                            )}
                        </div>

                        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-sm text-slate-500">Passenger</dt>
                                <dd className="font-semibold text-slate-950">{booking.passenger_name}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-slate-500">Email</dt>
                                <dd className="font-semibold text-slate-950">{booking.passenger_email}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-slate-500">Route</dt>
                                <dd className="font-semibold text-slate-950">
                                    {booking.schedule.origin} to {booking.schedule.destination}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm text-slate-500">Bus</dt>
                                <dd className="font-semibold text-slate-950">{booking.schedule.bus}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-slate-500">Departure</dt>
                                <dd className="font-semibold text-slate-950">{booking.schedule.departure_at}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-slate-500">Seats</dt>
                                <dd className="font-semibold text-slate-950">
                                    {booking.seats.map((seat) => seat.seat_number).join(', ')}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <aside className="h-max rounded-md border border-slate-200 bg-white p-5">
                        <h2 className="text-lg font-semibold text-slate-950">Payment</h2>
                        <dl className="mt-4 grid gap-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Amount</dt>
                                <dd className="font-semibold text-slate-950">
                                    {booking.currency} {booking.total_amount}
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Method</dt>
                                <dd className="font-medium capitalize text-slate-900">
                                    {booking.payment?.method?.replace('_', ' ')}
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Status</dt>
                                <dd className="font-medium capitalize text-slate-900">{booking.payment?.status}</dd>
                            </div>
                            <div>
                                <dt className="text-slate-500">Reference</dt>
                                <dd className="mt-1 break-all font-medium text-slate-900">{booking.payment?.reference}</dd>
                            </div>
                        </dl>
                    </aside>
                </div>
            </AdminLayout>
        </>
    );
}
