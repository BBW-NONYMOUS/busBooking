import { Link, usePage } from '@inertiajs/react';
import AppLayout from './AppLayout.jsx';
import { cn } from '../lib/utils.js';

const links = [
    ['/admin', 'Dashboard'],
    ['/admin/buses', 'Buses'],
    ['/admin/routes', 'Routes'],
    ['/admin/schedules', 'Schedules'],
    ['/admin/bookings', 'Bookings'],
    ['/admin/users', 'Users'],
];

export default function AdminLayout({ children }) {
    const { url = '' } = usePage();
    const currentPath = url.split('?')[0];

    return (
        <AppLayout>
            <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
                <aside className="lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto">
                    <nav className="flex gap-2 overflow-x-auto rounded-md border border-slate-200 bg-white p-2 shadow-sm lg:flex-col lg:overflow-x-visible">
                        {links.map(([href, label]) => (
                            <Link
                                key={href}
                                href={href}
                                className={cn(
                                    'shrink-0 rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100',
                                    (currentPath === href || (href !== '/admin' && currentPath.startsWith(href))) &&
                                        'bg-slate-950 text-white hover:bg-slate-900',
                                )}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                </aside>

                <section className="min-w-0">{children}</section>
            </div>
        </AppLayout>
    );
}
