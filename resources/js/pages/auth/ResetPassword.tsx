import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../layouts/AuthLayout';
import Button from '../../components/Button';
import Field from '../../components/Field';
import Icon from '../../components/Icon';

interface Props {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: Props) {
    const form = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/reset-password');
    }

    return (
        <AuthLayout
            title="Choose a new password"
            description="Your reset link is single use and expires after 60 minutes."
            footer={
                <>
                    Need a new link?{' '}
                    <Link href="/forgot-password" className="font-medium text-slate-900 underline underline-offset-4">
                        Request another
                    </Link>
                </>
            }
        >
            <Head title="Choose a new password · Pulse" />

            <form onSubmit={submit} className="space-y-5">
                <Field
                    label="Email address"
                    name="email"
                    type="email"
                    autoComplete="username"
                    readOnly
                    value={form.data.email}
                    onChange={(event) => form.setData('email', event.target.value)}
                    error={form.errors.email}
                    className="bg-slate-50 text-slate-500"
                />

                <Field
                    label="New password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    autoFocus
                    value={form.data.password}
                    onChange={(event) => form.setData('password', event.target.value)}
                    error={form.errors.password}
                    hint="At least 8 characters."
                    placeholder="••••••••"
                />

                <Field
                    label="Confirm new password"
                    name="password_confirmation"
                    type="password"
                    autoComplete="new-password"
                    value={form.data.password_confirmation}
                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                    error={form.errors.password_confirmation}
                    placeholder="••••••••"
                />

                <Button type="submit" disabled={form.processing} className="w-full">
                    {form.processing ? 'Saving…' : 'Reset password'}
                    {!form.processing && <Icon name="arrow-right" className="size-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
