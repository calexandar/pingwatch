import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../layouts/AuthLayout';
import Button from '../../components/Button';
import Field from '../../components/Field';
import Icon from '../../components/Icon';
import type { SharedProps } from '../../types';

export default function Login() {
    const { status } = usePage<SharedProps>().props;
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/login');
    }

    return (
        <AuthLayout
            title="Sign in to Pulse"
            description="Welcome back. Enter your details to continue monitoring."
            footer={
                <>
                    Don't have an account?{' '}
                    <Link href="/register" className="font-medium text-slate-900 underline underline-offset-4">
                        Create one
                    </Link>
                </>
            }
        >
            <Head title="Sign in · Pulse" />

            {status && (
                <div className="mb-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    <p>{status}</p>
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <Field
                    label="Email address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    value={form.data.email}
                    onChange={(event) => form.setData('email', event.target.value)}
                    error={form.errors.email}
                    placeholder="you@company.com"
                />

                <Field
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                    placeholder="••••••••"
                />

                <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                        <input
                            type="checkbox"
                            checked={form.data.remember}
                            onChange={(event) => form.setData('remember', event.target.checked)}
                            className="size-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                        />
                        Remember me
                    </label>

                    <Link
                        href="/forgot-password"
                        className="text-sm font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900"
                    >
                        Forgot password?
                    </Link>
                </div>

                <Button type="submit" disabled={form.processing} className="w-full">
                    {form.processing ? 'Signing in…' : 'Sign in'}
                    {!form.processing && <Icon name="arrow-right" className="size-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
