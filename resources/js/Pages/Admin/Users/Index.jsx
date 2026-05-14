import { Head, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function UsersIndex({ users = [] }) {
    const updateRole = (user, event) => {
        router.patch(`/admin/users/${user.id}`, {
            role: event.target.value,
        });
    };

    const destroyUser = (user) => {
        router.delete(`/admin/users/${user.id}`);
    };

    return (
        <>
            <Head title="Users" />
            <AdminLayout>
                <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
                    <div className="border-b border-slate-200 px-5 py-4">
                        <h1 className="text-xl font-semibold text-slate-950">Users</h1>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-slate-100 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">User</th>
                                    <th className="px-5 py-3 font-semibold">Role</th>
                                    <th className="px-5 py-3 font-semibold">Bookings</th>
                                    <th className="px-5 py-3 font-semibold"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td className="px-5 py-3">
                                            <p className="font-semibold text-slate-950">{user.name}</p>
                                            <p className="text-slate-500">{user.email}</p>
                                        </td>
                                        <td className="px-5 py-3">
                                            <select
                                                value={user.role}
                                                className="rounded-md border border-slate-300 px-3 py-2"
                                                onChange={(event) => updateRole(user, event)}
                                            >
                                                <option value="passenger">Passenger</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </td>
                                        <td className="px-5 py-3">{user.bookings_count}</td>
                                        <td className="px-5 py-3 text-right">
                                            <button
                                                type="button"
                                                className="rounded-md border border-red-300 px-3 py-2 font-semibold text-red-700 hover:bg-red-50"
                                                onClick={() => destroyUser(user)}
                                            >
                                                Delete
                                            </button>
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
