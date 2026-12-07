import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../layouts/AuthLayout';
import Button from '../../components/Button';
import Field from '../../components/Field';
import Icon from '../../components/Icon';
import type { SharedProps } from '../../types';

export default function ForgotPassword() {
    const { status } = usePage<SharedProps>().props;
    const form = useForm({ email: '' });

    function submit(event: FormEvent) {
        event.preventDefault();
        form.post('/forgot-password');
    }

    return (
        <AuthLayout
            title="Reset your password"
            description="Enter your email and we'll send you a link to choose a new password."
            footer={
                <>
                    Remembered it?{' '}
                    <Link href="/login" className="font-medium text-slate-900 underline underline-offset-4">
                        Back to sign in
                    </Link>
                </>
            }
        >
            <Head title="Reset password · Pulse" />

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

                <Button type="submit" disabled={form.processing} className="w-full">
                    {form.processing ? 'Sending link…' : 'Email reset link'}
                    {!form.processing && <Icon name="arrow-right" className="size-4" />}
                </Button>
            </form>
        </AuthLayout>
    );
}
