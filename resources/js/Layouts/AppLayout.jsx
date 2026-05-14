import { Link, router, usePage } from '@inertiajs/react';

export default function AppLayout({ children }) {
    const { auth, flash = {} } = usePage().props;
    const user = auth?.user;

    const logout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                    <Link href="/" className="text-lg font-semibold text-brand-700">
                        Bus Booking
                    </Link>

                    <nav className="flex flex-wrap items-center gap-2 text-sm">
                        <Link href="/" className="rounded-md px-3 py-2 font-medium text-slate-700 hover:bg-slate-100">
                            Search
                        </Link>
                        {user && (
                            <Link href="/bookings" className="rounded-md px-3 py-2 font-medium text-slate-700 hover:bg-slate-100">
                                Bookings
                            </Link>
                        )}
                        {user?.role === 'admin' && (
                            <Link href="/admin" className="rounded-md px-3 py-2 font-medium text-slate-700 hover:bg-slate-100">
                                Admin
                            </Link>
                        )}
                        {!user && (
                            <Link href="/login" className="rounded-md px-3 py-2 font-medium text-slate-700 hover:bg-slate-100">
                                Login
                            </Link>
                        )}
                        {!user && (
                            <Link href="/register" className="rounded-md bg-brand-700 px-3 py-2 font-semibold text-white hover:bg-brand-600">
                                Register
                            </Link>
                        )}
                        {user && (
                            <button
                                type="button"
                                className="rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-700 hover:bg-slate-100"
                                onClick={logout}
                            >
                                Logout
                            </button>
                        )}
                    </nav>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                {flash.success && (
                    <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                        {flash.success}
                    </div>
                )}
                {flash.error && (
                    <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                        {flash.error}
                    </div>
                )}
                {children}
            </main>
        </div>
    );
}
