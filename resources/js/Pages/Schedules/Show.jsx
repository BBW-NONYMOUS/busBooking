import { Head, useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout.jsx';
import { Badge } from '../../Components/ui/badge.jsx';
import { Button } from '../../Components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../Components/ui/card.jsx';
import { Progress } from '../../Components/ui/progress.jsx';

export default function ScheduleShow({ schedule, seats = [] }) {
    const form = useForm({
        seat_ids: [],
        payment_method: 'card',
        passenger_phone: '',
    });

    const selectedSeats = seats.filter((seat) => form.data.seat_ids.includes(seat.id));
    const total = selectedSeats.length * Number(schedule.fare);

    const toggleSeat = (seat) => {
        if (seat.reserved) {
            return;
        }

        form.setData(
            'seat_ids',
            form.data.seat_ids.includes(seat.id)
                ? form.data.seat_ids.filter((id) => id !== seat.id)
                : [...form.data.seat_ids, seat.id],
        );
    };

    const book = (event) => {
        event.preventDefault();
        form.post(`/schedules/${schedule.id}/bookings`);
    };

    return (
        <>
            <Head title="Select seats" />
            <AppLayout>
                <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                    <Card>
                        <CardHeader className="border-b border-slate-200">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <CardTitle className="text-2xl">
                                    {schedule.origin} to {schedule.destination}
                                </CardTitle>
                                <CardDescription className="mt-1">
                                    {schedule.bus}
                                    {schedule.operator && <span>, {schedule.operator}</span>}
                                </CardDescription>
                            </div>
                            <div className="grid min-w-48 gap-2 text-right text-sm">
                                <p className="font-semibold text-slate-950">
                                    {schedule.currency} {schedule.fare}
                                </p>
                                <div>
                                    <Badge variant={schedule.available_seats > 0 ? 'success' : 'warning'}>
                                        {schedule.available_seats} seats left
                                    </Badge>
                                </div>
                                <Progress value={schedule.reserved_seats} max={schedule.seat_count} />
                            </div>
                        </div>
                        </CardHeader>

                        <CardContent className="pt-5">
                        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8">
                            {seats.map((seat) => {
                                const seatClass = seat.reserved
                                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                                    : form.data.seat_ids.includes(seat.id)
                                      ? 'border-brand-700 bg-brand-700 text-white'
                                      : 'border-slate-300 bg-white text-slate-800 hover:border-brand-600';

                                return (
                                    <button
                                        key={seat.id}
                                        type="button"
                                        className={`aspect-square rounded-md border text-sm font-semibold ${seatClass}`}
                                        disabled={seat.reserved}
                                        onClick={() => toggleSeat(seat)}
                                    >
                                        {seat.seat_number}
                                    </button>
                                );
                            })}
                        </div>
                        {form.errors.seat_ids && <p className="mt-3 text-sm text-red-600">{form.errors.seat_ids}</p>}
                        {form.errors.schedule && <p className="mt-3 text-sm text-red-600">{form.errors.schedule}</p>}
                        </CardContent>
                    </Card>

                    <Card className="h-max">
                        <CardHeader>
                            <CardTitle>Booking</CardTitle>
                        </CardHeader>
                        <CardContent>
                        <dl className="grid gap-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Departure</dt>
                                <dd className="font-medium text-slate-900">{schedule.departure_at}</dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Seats</dt>
                                <dd className="font-medium text-slate-900">
                                    {selectedSeats.map((seat) => seat.seat_number).join(', ') || '-'}
                                </dd>
                            </div>
                            <div className="flex justify-between gap-4 border-t border-slate-200 pt-3">
                                <dt className="font-semibold text-slate-900">Total</dt>
                                <dd className="font-semibold text-slate-950">
                                    {schedule.currency} {total.toFixed(2)}
                                </dd>
                            </div>
                        </dl>

                        <form className="mt-5 grid gap-4" onSubmit={book}>
                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Payment method
                                <select
                                    value={form.data.payment_method}
                                    onChange={(event) => form.setData('payment_method', event.target.value)}
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                >
                                    <option value="card">Card</option>
                                    <option value="mobile_wallet">Mobile wallet</option>
                                    <option value="cash">Cash</option>
                                </select>
                                {form.errors.payment_method && (
                                    <span className="text-sm text-red-600">{form.errors.payment_method}</span>
                                )}
                            </label>

                            <label className="grid gap-2 text-sm font-medium text-slate-700">
                                Phone
                                <input
                                    value={form.data.passenger_phone}
                                    onChange={(event) => form.setData('passenger_phone', event.target.value)}
                                    type="text"
                                    className="rounded-md border border-slate-300 px-3 py-2"
                                />
                                {form.errors.passenger_phone && (
                                    <span className="text-sm text-red-600">{form.errors.passenger_phone}</span>
                                )}
                            </label>

                            <Button
                                type="submit"
                                disabled={form.processing || form.data.seat_ids.length === 0}
                            >
                                Confirm booking
                            </Button>
                        </form>
                        </CardContent>
                    </Card>
                </div>
            </AppLayout>
        </>
    );
}
