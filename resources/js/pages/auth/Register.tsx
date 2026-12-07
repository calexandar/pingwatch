import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../layouts/AuthLayout';
import Button from '../../components/Button';
import Field from '../../components/Field';
import Icon from '../../components/Icon';

export default function Register() {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/register');
    }

    return (
        <AuthLayout
            title="Create your account"
            description="Start monitoring in minutes. No credit card required."
            footer={
                <>
                    Already have an account?{' '}
                    <Link href="/login" className="font-medium text-slate-900 underline underline-offset-4">
                        Sign in
                    </Link>
                </>
            }
        >
            <Head title="Create account · Pulse" />

            <form onSubmit={submit} className="space-y-5">
                <Field
                    label="Full name"
                    name="name"
                    autoComplete="name"
                    autoFocus
                    value={form.data.name}
                    onChange={(event) => form.setData('name', event.target.value)}
                    error={form.errors.name}
                    placeholder="Alex Morgan"
                />

                <Field
                    label="Work email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.data.email}
                    onChange={(event) => form.setData('email', event.target.value)}
                    error={form.errors.email}
                    placeholder="you@company.com"
                />

                <Field
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                    hint="At least 8 characters."
                    placeholder="••••••••"
                />

                <Field
                    label="Confirm password"
                    name="password_confirmation"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                    error={form.errors.password_confirmation}
                    placeholder="••••••••"
                />

                <Button type="submit" disabled={form.processing} className="w-full">
                    {form.processing ? 'Creating account…' : 'Create account'}
                    {!form.processing && <Icon name="arrow-right" className="size-4" />}
                </Button>

                <p className="text-center text-xs leading-5 text-slate-500">
                    By creating an account you agree to our terms of service and privacy policy.
                </p>
            </form>
        </AuthLayout>
    );
}
