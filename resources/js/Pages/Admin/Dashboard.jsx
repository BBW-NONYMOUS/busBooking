import { Head, Link, usePage } from '@inertiajs/react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AdminLayout from '../../Layouts/AdminLayout.jsx';
import { Badge } from '../../Components/ui/badge.jsx';
import { Button } from '../../Components/ui/button.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../Components/ui/card.jsx';
import { Progress } from '../../Components/ui/progress.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../Components/ui/table.jsx';

const statusColors = {
    confirmed: '#0f766e',
    cancelled: '#be123c',
};

const statStyles = {
    buses: 'bg-cyan-50 text-cyan-700',
    routes: 'bg-violet-50 text-violet-700',
    schedules: 'bg-amber-50 text-amber-700',
    bookings: 'bg-emerald-50 text-emerald-700',
    users: 'bg-slate-100 text-slate-700',
    revenue: 'bg-rose-50 text-rose-700',
};

const statLabels = {
    buses: 'Buses',
    routes: 'Routes',
    schedules: 'Schedules',
    bookings: 'Bookings',
    users: 'Users',
    revenue: 'Revenue',
};

export default function AdminDashboard({ stats = {}, recentBookings = [], charts = {} }) {
    const { booking = {} } = usePage().props;
    const currency = booking.currency || 'PHP';
    const revenueByDay = charts.revenueByDay || [];
    const bookingsByStatus = charts.bookingsByStatus || [];
    const scheduleCapacity = charts.scheduleCapacity || [];

    return (
        <>
            <Head title="Admin dashboard" />
            <AdminLayout>
                <div className="grid gap-6">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-2xl font-semibold text-slate-950">Dashboard</h1>
                        <p className="text-sm text-slate-600">Monitor bookings, revenue, and schedule capacity.</p>
                    </div>

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {Object.entries(stats).map(([label, value]) => (
                            <Card key={label}>
                                <CardHeader className="flex-row items-center justify-between gap-4">
                                    <div className="grid gap-1.5">
                                        <CardDescription>{statLabels[label] || label.replace('_', ' ')}</CardDescription>
                                        <CardTitle className="text-2xl">
                                            {label === 'revenue' ? `${currency} ${Number(value).toFixed(2)}` : value}
                                        </CardTitle>
                                    </div>
                                    <div
                                        className={`flex size-10 items-center justify-center rounded-md text-sm font-semibold ${statStyles[label] || 'bg-slate-100 text-slate-700'}`}
                                    >
                                        {(statLabels[label] || label).slice(0, 1)}
                                    </div>
                                </CardHeader>
                            </Card>
                        ))}
                    </section>

                    <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue trend</CardTitle>
                                <CardDescription>Confirmed booking revenue for the last 7 days</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="h-72 min-w-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={revenueByDay} margin={{ left: 0, right: 16, top: 8, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                            <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
                                            <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                                            <Tooltip />
                                            <Line
                                                type="monotone"
                                                dataKey="revenue"
                                                stroke="#0f766e"
                                                strokeWidth={3}
                                                dot={{ r: 3 }}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Booking status</CardTitle>
                                <CardDescription>Confirmed and cancelled bookings</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="h-72 min-w-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={bookingsByStatus} dataKey="total" nameKey="status" outerRadius={92} label>
                                                {bookingsByStatus.map((entry) => (
                                                    <Cell key={entry.status} fill={statusColors[entry.status] || '#64748b'} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    <Card>
                        <CardHeader>
                            <CardTitle>Upcoming schedule capacity</CardTitle>
                            <CardDescription>Accurate reserved and available seats for the next active schedules</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {scheduleCapacity.length === 0 ? (
                                <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">
                                    No upcoming schedules.
                                </div>
                            ) : (
                                <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
                                    <div className="h-72 min-w-0">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={scheduleCapacity} margin={{ left: 0, right: 16, top: 8, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                                <XAxis dataKey="route" hide />
                                                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
                                                <Tooltip />
                                                <Bar dataKey="reserved" stackId="seats" fill="#0f766e" name="Reserved" />
                                                <Bar dataKey="available" stackId="seats" fill="#cbd5e1" name="Available" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="flex flex-col gap-4">
                                        {scheduleCapacity.map((schedule) => (
                                            <div key={schedule.route} className="grid gap-2">
                                                <div className="flex items-center justify-between gap-3 text-sm">
                                                    <p className="font-medium text-slate-950">{schedule.route}</p>
                                                    <p className="text-slate-500">
                                                        {schedule.available}/{schedule.capacity} left
                                                    </p>
                                                </div>
                                                <Progress value={schedule.reserved} max={schedule.capacity} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Recent bookings</CardTitle>
                            <CardDescription>Latest passenger activity</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {recentBookings.length === 0 ? (
                                <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center text-sm text-slate-600">
                                    No recent bookings.
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Reference</TableHead>
                                            <TableHead>Route</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead className="text-right">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentBookings.map((booking) => (
                                            <TableRow key={booking.id}>
                                                <TableCell className="font-semibold text-slate-950">{booking.reference}</TableCell>
                                                <TableCell>{booking.route}</TableCell>
                                                <TableCell>
                                                    <Badge variant={booking.status === 'confirmed' ? 'success' : 'destructive'}>
                                                        {booking.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="font-semibold text-slate-950">
                                                    {booking.currency} {booking.total_amount}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button as={Link} href={`/admin/bookings/${booking.id}`} variant="outline" size="sm">
                                                        View
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </AdminLayout>
        </>
    );
}
