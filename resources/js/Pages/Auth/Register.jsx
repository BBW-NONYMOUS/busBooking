import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '../../Layouts/AppLayout.jsx';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event) => {
        event.preventDefault();
        form.post('/register');
    };

    return (
        <>
            <Head title="Register" />
            <AppLayout>
                <div className="mx-auto max-w-md rounded-md border border-slate-200 bg-white p-6">
                    <h1 className="text-2xl font-semibold text-slate-950">Register</h1>

                    <form className="mt-6 grid gap-4" onSubmit={submit}>
                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Name
                            <input
                                value={form.data.name}
                                onChange={(event) => form.setData('name', event.target.value)}
                                type="text"
                                className="rounded-md border border-slate-300 px-3 py-2"
                                autoComplete="name"
                            />
                            {form.errors.name && <span className="text-sm text-red-600">{form.errors.name}</span>}
                        </label>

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
                                autoComplete="new-password"
                            />
                            {form.errors.password && <span className="text-sm text-red-600">{form.errors.password}</span>}
                        </label>

                        <label className="grid gap-2 text-sm font-medium text-slate-700">
                            Confirm password
                            <input
                                value={form.data.password_confirmation}
                                onChange={(event) => form.setData('password_confirmation', event.target.value)}
                                type="password"
                                className="rounded-md border border-slate-300 px-3 py-2"
                                autoComplete="new-password"
                            />
                        </label>

                        <button
                            type="submit"
                            className="rounded-md bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-600"
                            disabled={form.processing}
                        >
                            Register
                        </button>
                    </form>

                    <p className="mt-4 text-sm text-slate-600">
                        Already registered?{' '}
                        <Link href="/login" className="font-semibold text-brand-700">
                            Login
                        </Link>
                    </p>
                </div>
            </AppLayout>
        </>
    );
}
