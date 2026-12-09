import { Head, Link, router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLayout from '../../layouts/AppLayout';
import Button, { buttonClass } from '../../components/Button';
import Card from '../../components/Card';
import Icon from '../../components/Icon';
import MonitorStatusBadge from '../../components/MonitorStatusBadge';
import PageHeader from '../../components/PageHeader';
import { formatDateTime, intervalLabel } from '../../lib/monitors';
import type { Monitor } from '../../types';

interface Props {
    monitor: Monitor;
}

export default function MonitorShow({ monitor }: Props) {
    function destroy() {
        if (window.confirm(`Delete “${monitor.name}”? This cannot be undone.`)) {
            router.delete(`/monitors/${monitor.id}`);
        }
    }

    return (
        <AppLayout title={monitor.name}>
            <Head title={`${monitor.name} · Pulse`} />

            <PageHeader
                title={monitor.name}
                description={`${monitor.method} ${monitor.url}`}
                actions={
                    <>
                        <Link href="/monitors" className={buttonClass('secondary')}>
                            Back
                        </Link>
                        <Button
                            variant="secondary"
                            onClick={() => router.post(`/monitors/${monitor.id}/check`)}
                            disabled={!monitor.is_active}
                            title={monitor.is_active ? undefined : 'Resume the monitor to run a check'}
                        >
                            Check now
                        </Button>
                        {monitor.is_active ? (
                            <Button variant="secondary" onClick={() => router.post(`/monitors/${monitor.id}/pause`)}>
                                Pause
                            </Button>
                        ) : (
                            <Button variant="secondary" onClick={() => router.post(`/monitors/${monitor.id}/resume`)}>
                                Resume
                            </Button>
                        )}
                        <Link href={`/monitors/${monitor.id}/edit`} className={buttonClass('primary')}>
                            Edit
                        </Link>
                    </>
                }
            >
                <div className="mt-2">
                    <MonitorStatusBadge status={monitor.status} />
                </div>
            </PageHeader>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card title="Configuration" description="What Pulse checks and how often.">
                    <dl className="divide-y divide-slate-100">
                        <Detail label="URL" value={monitor.url} mono />
                        <Detail label="Method" value={monitor.method} />
                        <Detail label="Interval" value={`Every ${intervalLabel(monitor.interval_seconds)}`} />
                        <Detail label="Timeout" value={`${monitor.timeout_seconds} seconds`} />
                        <Detail label="Expected status codes" value={statusCodes(monitor)} />
                        <Detail label="Failures before down" value={String(monitor.failure_threshold)} />
                        <Detail label="Successes before recovery" value={String(monitor.recovery_threshold)} />
                    </dl>
                </Card>

                <Card title="Health" description="The latest result and the next scheduled check.">
                    <dl className="divide-y divide-slate-100">
                        <Detail label="Status" value={<MonitorStatusBadge status={monitor.status} />} />
                        <Detail label="Last checked" value={formatDateTime(monitor.last_checked_at)} />
                        <Detail label="Last response" value={responseTime(monitor)} />
                        <Detail label="Next check" value={formatDateTime(monitor.next_check_at)} />
                        <Detail label="Consecutive failures" value={String(monitor.consecutive_failures)} />
                        <Detail label="Consecutive successes" value={String(monitor.consecutive_successes)} />
                        <Detail label="Created" value={formatDateTime(monitor.created_at)} />
                    </dl>
                </Card>
            </div>

            <Card title="Danger zone" description="Remove this monitor from the workspace." className="mt-6">
                <div className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-200/60">
                            <Icon name="incidents" className="size-4" />
                        </span>
                        <div>
                            <p className="text-sm font-medium text-slate-900">Delete this monitor</p>
                            <p className="mt-0.5 max-w-md text-sm text-slate-500">
                                The monitor stops being checked and its configuration is permanently removed.
                            </p>
                        </div>
                    </div>
                    <Button variant="danger" onClick={destroy} className="shrink-0">
                        Delete monitor
                    </Button>
                </div>
            </Card>
        </AppLayout>
    );
}

function Detail({ label, value, mono = false }: { label: string; value: ReactNode; mono?: boolean }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd
                className={`max-w-[60%] truncate text-right text-sm font-medium text-slate-900 ${mono ? 'font-mono text-xs' : ''}`}
            >
                {value}
            </dd>
        </div>
    );
}

function statusCodes(monitor: Monitor) {
    return monitor.expected_status_codes.length ? monitor.expected_status_codes.join(', ') : '—';
}

function responseTime(monitor: Monitor) {
    return monitor.last_response_time_ms === null ? '—' : `${monitor.last_response_time_ms} ms`;
}
