import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { Badge } from '../../../Components/ui/badge.jsx';
import { Button } from '../../../Components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../../../Components/ui/card.jsx';
import { Progress } from '../../../Components/ui/progress.jsx';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../../Components/ui/table.jsx';

export default function SchedulesIndex({ schedules = [] }) {
    const destroySchedule = (schedule) => {
        router.delete(`/admin/schedules/${schedule.id}`);
    };

    return (
        <>
            <Head title="Schedules" />
            <AdminLayout>
                <Card>
                    <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                        <CardTitle>Schedules</CardTitle>
                        <Button as={Link} href="/admin/schedules/create">
                            Add schedule
                        </Button>
                    </CardHeader>
                    <CardContent>
                        <Table className="min-w-[980px]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Route</TableHead>
                                    <TableHead>Bus</TableHead>
                                    <TableHead>Departure</TableHead>
                                    <TableHead>Fare</TableHead>
                                    <TableHead>Availability</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {schedules.map((schedule) => (
                                    <TableRow key={schedule.id}>
                                        <TableCell className="font-semibold text-slate-950">{schedule.route}</TableCell>
                                        <TableCell>{schedule.bus}</TableCell>
                                        <TableCell>{schedule.departure_at}</TableCell>
                                        <TableCell>
                                            {schedule.currency} {schedule.fare}
                                        </TableCell>
                                        <TableCell>
                                            <div className="grid min-w-40 gap-2">
                                                <div className="flex justify-between gap-3 text-xs text-slate-500">
                                                    <span>{schedule.reserved_seats} reserved</span>
                                                    <span>{schedule.available_seats} left</span>
                                                </div>
                                                <Progress value={schedule.reserved_seats} max={schedule.seat_count} />
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={schedule.status === 'scheduled' ? 'success' : 'destructive'}>
                                                {schedule.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button as={Link} href={`/admin/schedules/${schedule.id}/edit`} variant="outline" size="sm">
                                                    Edit
                                                </Button>
                                                <Button
                                                    as="button"
                                                    type="button"
                                                    variant="destructive"
                                                    size="sm"
                                                    onClick={() => destroySchedule(schedule)}
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </AdminLayout>
        </>
    );
}
