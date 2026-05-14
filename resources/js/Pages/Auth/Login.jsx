import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout.jsx';

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event) => {
        event.preventDefault();
        form.post('/login');
    };

    return (
        <>
            <Head title="Login" />
            <AppLayout>
                <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-6">
                    <h1 className="text-2xl font-semibold text-slate-950">Login</h1>

                    <form className="mt-6 grid gap-4" onSubmit={submit}>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Email
                            <input
                                value={form.data.email}
                                onChange={(event) => form.setData('email', event.target.value)}
                                type="email"
                                className="rounded-md border border-slate-300 px-3 py-2"
                                autoComplete="email"
                            />
                            {form.errors.email && <span className="text-sm text-red-600">{form.errors.email}</span>}
                        </label>

                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Password
                            <input
                                value={form.data.password}
                                onChange={(event) => form.setData('password', event.target.value)}
                                type="password"
                                className="rounded-md border border-slate-300 px-3 py-2"
                                autoComplete="current-password"
                            />
                            {form.errors.password && <span className="text-sm text-red-600">{form.errors.password}</span>}
                        </label>

                        <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                                checked={form.data.remember}
                                onChange={(event) => form.setData('remember', event.target.checked)}
                                type="checkbox"
                                className="h-4 w-4 rounded border-slate-300"
                            />
                            Remember me
                        </label>

                        <button
                            type="submit"
                            className="rounded-md bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-600"
                            disabled={form.processing}
                        >
                            Login
                        </button>
                    </form>

                    <p className="mt-4 text-sm text-slate-600">
                        No account?{' '}
                        <Link href="/register" className="font-semibold text-brand-700">
                            Register
                        </Link>
                    </p>
                </div>
            </AppLayout>
        </>
    );
}
