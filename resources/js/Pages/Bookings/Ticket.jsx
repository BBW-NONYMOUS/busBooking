import { Head, Link } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout.jsx';

export default function BookingTicket({ booking, issued_at }) {
    const seatNumbers = booking.seats.map((seat) => seat.seat_number).join(', ');

    const printTicket = () => {
        window.print();
    };

    return (
        <>
            <Head title={`Ticket ${booking.reference}`} />
            <AppLayout>
                <div className="mx-auto grid max-w-4xl gap-4 print:block">
                    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                        <Link
                            href={`/bookings/${booking.id}`}
                            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                        >
                            Back to booking
                        </Link>
                        <button
                            type="button"
                            className="rounded-md bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
                            onClick={printTicket}
                        >
                            Print ticket
                        </button>
                    </div>

                    <section className="overflow-hidden rounded-md border border-slate-200 bg-white print:border-slate-900">
                        <div className="grid gap-5 border-b border-slate-200 bg-slate-950 p-6 text-white sm:grid-cols-[1fr_auto] sm:items-start print:bg-white print:text-slate-950">
                            <div>
                                <p className="text-sm font-semibold uppercase tracking-wide text-brand-100 print:text-slate-600">
                                    Bus Booking Ticket
                                </p>
                                <h1 className="mt-2 text-2xl font-semibold">{booking.reference}</h1>
                                <p className="mt-1 text-sm text-slate-300 print:text-slate-600">
                                    Issued {issued_at}
                                </p>
                            </div>
                            <div className="rounded-md border border-white/40 px-4 py-3 text-center print:border-slate-300">
                                <p className="text-xs uppercase tracking-wide text-slate-300 print:text-slate-500">Status</p>
                                <p className="mt-1 text-lg font-semibold capitalize">{booking.status}</p>
                            </div>
                        </div>

                        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_260px]">
                            <div className="grid gap-6">
                                <div>
                                    <h2 className="text-lg font-semibold text-slate-950">
                                        {booking.schedule.origin} to {booking.schedule.destination}
                                    </h2>
                                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                                        <TicketField label="Departure" value={booking.schedule.departure_at} />
                                        <TicketField label="Arrival" value={booking.schedule.arrival_at || 'Not set'} />
                                        <TicketField label="Bus" value={booking.schedule.bus} />
                                        <TicketField label="Seats" value={seatNumbers} />
                                    </dl>
                                </div>

                                <div className="border-t border-slate-200 pt-5">
                                    <h2 className="text-lg font-semibold text-slate-950">Passenger</h2>
                                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                                        <TicketField label="Name" value={booking.passenger_name} />
                                        <TicketField label="Email" value={booking.passenger_email} />
                                        <TicketField label="Phone" value={booking.passenger_phone || 'Not provided'} />
                                        <TicketField label="Booking ID" value={booking.id} />
                                    </dl>
                                </div>
                            </div>

                            <aside className="h-max rounded-md border border-slate-200 p-5">
                                <h2 className="text-lg font-semibold text-slate-950">Receipt</h2>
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
                                            {booking.payment?.method?.replace('_', ' ') || 'Not set'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-slate-500">Payment</dt>
                                        <dd className="font-medium capitalize text-slate-900">
                                            {booking.payment?.status || 'Not set'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-slate-500">Payment reference</dt>
                                        <dd className="mt-1 break-all font-medium text-slate-900">
                                            {booking.payment?.reference || 'Not set'}
                                        </dd>
                                    </div>
                                </dl>
                            </aside>
                        </div>

                        <div className="border-t border-slate-200 px-6 py-4 text-sm text-slate-600">
                            Present this ticket at boarding. Seat assignment is valid only for the listed schedule and passenger.
                        </div>
                    </section>
                </div>
            </AppLayout>
        </>
    );
}

function TicketField({ label, value }) {
    return (
        <div>
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="mt-1 font-semibold text-slate-950">{value}</dd>
        </div>
    );
}
