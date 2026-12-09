import { Link, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import Button from './Button';
import Field from './Field';
import type { Monitor, MonitorMethod } from '../types';

interface Props {
    monitor?: Monitor;
    action: string;
    method: 'post' | 'put';
    submitLabel: string;
}

interface MonitorFormData {
    name: string;
    url: string;
    method: MonitorMethod;
    interval_seconds: number;
    timeout_seconds: number;
    expected_status_codes: string;
    failure_threshold: number;
    recovery_threshold: number;
}

const intervals = [
    { value: 30, label: 'Every 30 seconds' },
    { value: 60, label: 'Every minute' },
    { value: 300, label: 'Every 5 minutes' },
    { value: 900, label: 'Every 15 minutes' },
    { value: 1800, label: 'Every 30 minutes' },
    { value: 3600, label: 'Every 60 minutes' },
];

const methods: MonitorMethod[] = ['GET', 'HEAD', 'POST'];

export default function MonitorForm({ monitor, action, method, submitLabel }: Props) {
    const form = useForm<MonitorFormData>({
        name: monitor?.name ?? '',
        url: monitor?.url ?? '',
        method: monitor?.method ?? 'GET',
        interval_seconds: monitor?.interval_seconds ?? 300,
        timeout_seconds: monitor?.timeout_seconds ?? 10,
        expected_status_codes: (monitor?.expected_status_codes ?? [200]).join(', '),
        failure_threshold: monitor?.failure_threshold ?? 3,
        recovery_threshold: monitor?.recovery_threshold ?? 2,
    });

    function submit(event: FormEvent) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            expected_status_codes: parseStatusCodes(data.expected_status_codes),
        }));

        if (method === 'put') {
            form.put(action);
        } else {
            form.post(action);
        }
    }

    return (
        <form onSubmit={submit}>
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="grid gap-5 px-5 py-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <Field
                            label="Name"
                            name="name"
                            autoFocus
                            value={form.data.name}
                            onChange={(event) => form.setData('name', event.target.value)}
                            error={form.errors.name}
                            placeholder="API health"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <Field
                            label="URL"
                            name="url"
                            type="url"
                            value={form.data.url}
                            onChange={(event) => form.setData('url', event.target.value)}
                            error={form.errors.url}
                            placeholder="https://example.com/health"
                            hint="Public HTTP or HTTPS endpoints only. Local and private addresses are blocked."
                        />
                    </div>

                    <SelectField
                        label="Method"
                        name="method"
                        value={form.data.method}
                        onChange={(value) => form.setData('method', value as MonitorMethod)}
                        error={form.errors.method}
                    >
                        {methods.map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </SelectField>

                    <SelectField
                        label="Check interval"
                        name="interval_seconds"
                        value={String(form.data.interval_seconds)}
                        onChange={(value) => form.setData('interval_seconds', Number(value))}
                        error={form.errors.interval_seconds}
                    >
                        {intervals.map((interval) => (
                            <option key={interval.value} value={interval.value}>
                                {interval.label}
                            </option>
                        ))}
                    </SelectField>

                    <Field
                        label="Timeout (seconds)"
                        name="timeout_seconds"
                        type="number"
                        min={1}
                        max={60}
                        value={form.data.timeout_seconds}
                        onChange={(event) => form.setData('timeout_seconds', Number(event.target.value))}
                        error={form.errors.timeout_seconds}
                        hint="How long to wait for a response. 1–60 seconds."
                    />

                    <Field
                        label="Expected status codes"
                        name="expected_status_codes"
                        value={form.data.expected_status_codes}
                        onChange={(event) => form.setData('expected_status_codes', event.target.value)}
                        error={form.errors.expected_status_codes}
                        hint="Comma-separated, for example 200, 204."
                    />

                    <Field
                        label="Failures before down"
                        name="failure_threshold"
                        type="number"
                        min={1}
                        max={20}
                        value={form.data.failure_threshold}
                        onChange={(event) => form.setData('failure_threshold', Number(event.target.value))}
                        error={form.errors.failure_threshold}
                        hint="Consecutive failures before the monitor is marked down."
                    />

                    <Field
                        label="Successes before recovery"
                        name="recovery_threshold"
                        type="number"
                        min={1}
                        max={20}
                        value={form.data.recovery_threshold}
                        onChange={(event) => form.setData('recovery_threshold', Number(event.target.value))}
                        error={form.errors.recovery_threshold}
                        hint="Consecutive successes before the monitor recovers."
                    />
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-4">
                    <Link
                        href={monitor ? `/monitors/${monitor.id}` : '/monitors'}
                        className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                        Cancel
                    </Link>
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? 'Saving…' : submitLabel}
                    </Button>
                </div>
            </div>
        </form>
    );
}

function SelectField({
    label,
    name,
    value,
    onChange,
    error,
    children,
}: {
    label: string;
    name: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={name} className="block text-sm font-medium text-slate-700">
                {label}
            </label>
            <select
                id={name}
                name={name}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${name}-error` : undefined}
                className={`block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:ring-2 focus:ring-slate-900/10 ${
                    error
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                        : 'border-slate-300 focus:border-slate-900'
                }`}
            >
                {children}
            </select>
            {error && (
                <p id={`${name}-error`} className="text-xs font-medium text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}

function parseStatusCodes(value: string): number[] {
    return value
        .split(',')
        .map((code) => Number(code.trim()))
        .filter((code) => Number.isInteger(code) && code > 0);
}
