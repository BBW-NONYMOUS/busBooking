import { Head, Link } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout.jsx';
import { Badge } from '../../Components/ui/badge.jsx';
import { Button } from '../../Components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../Components/ui/card.jsx';

export default function BookingsIndex({ bookings = [] }) {
    return (
        <>
            <Head title="Bookings" />
            <AppLayout>
                <Card>
                    <CardHeader className="border-b border-slate-200">
                        <CardTitle>Bookings</CardTitle>
                        <CardDescription>View your trips, tickets, and payment details.</CardDescription>
                    </CardHeader>

                    {bookings.length === 0 ? (
                        <CardContent>
                            <div className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-md border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
                                <div className="flex size-12 items-center justify-center rounded-md bg-white text-xl font-semibold text-brand-700 shadow-sm">
                                    B
                                </div>
                                <div className="grid max-w-md gap-1">
                                    <h2 className="text-lg font-semibold text-slate-950">No bookings yet.</h2>
                                    <p className="text-sm leading-6 text-slate-600">
                                        When you reserve a seat, the booking and ticket details will appear here.
                                    </p>
                                </div>
                                <Button as={Link} href="/">
                                    Search schedules
                                </Button>
                            </div>
                        </CardContent>
                    ) : (
                        <div className="divide-y divide-slate-200">
                            {bookings.map((booking) => (
                                <div
                                    key={booking.id}
                                    className="grid gap-4 px-5 py-4 md:grid-cols-[minmax(0,1fr)_170px_140px_auto] md:items-center"
                                >
                                    <div className="min-w-0">
                                        <p className="font-semibold text-slate-950">{booking.reference}</p>
                                        <p className="mt-1 truncate text-sm text-slate-600">
                                            {booking.schedule.origin} to {booking.schedule.destination}
                                        </p>
                                    </div>
                                    <p className="text-sm text-slate-700">{booking.schedule.departure_at}</p>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge variant={booking.status === 'confirmed' ? 'success' : 'destructive'}>
                                            {booking.status}
                                        </Badge>
                                        <p className="text-sm font-semibold text-slate-950">
                                            {booking.currency} {booking.total_amount}
                                        </p>
                                    </div>
                                    <Button as={Link} href={`/bookings/${booking.id}`} variant="outline">
                                        View
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </AppLayout>
        </>
    );
}
