import { Head, Link } from '@inertiajs/react';
import AppLayout from '../../layouts/AppLayout';
import { buttonClass } from '../../components/Button';
import Card from '../../components/Card';
import EmptyState from '../../components/EmptyState';
import Icon from '../../components/Icon';
import MonitorStatusBadge from '../../components/MonitorStatusBadge';
import PageHeader from '../../components/PageHeader';
import { formatDateTime, intervalLabel } from '../../lib/monitors';
import type { Monitor } from '../../types';

interface Props {
    monitors: Monitor[];
}

export default function MonitorsIndex({ monitors }: Props) {
    return (
        <AppLayout title="Monitors">
            <Head title="Monitors · Pulse" />

            <PageHeader
                title="Monitors"
                description="Track uptime and response time for your websites and APIs."
                actions={
                    <Link href="/monitors/create" className={buttonClass('primary')}>
                        <Icon name="plus" className="size-4" />
                        New monitor
                    </Link>
                }
            />

            {monitors.length === 0 ? (
                <Card>
                    <EmptyState
                        title="No monitors yet"
                        description="Monitors check a URL on a schedule and raise an incident when it stops responding."
                        icon={<Icon name="monitors" className="size-5" />}
                        actions={
                            <Link href="/monitors/create" className={buttonClass('primary')}>
                                Create your first monitor
                            </Link>
                        }
                    />
                </Card>
            ) : (
                <Card>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-sm">
                            <thead className="text-left text-xs tracking-wide text-slate-500 uppercase">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Monitor</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Uptime</th>
                                    <th className="px-4 py-3 font-medium">Response</th>
                                    <th className="px-4 py-3 font-medium">Interval</th>
                                    <th className="px-4 py-3 font-medium">Last checked</th>
                                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {monitors.map((monitor) => (
                                    <tr key={monitor.id}>
                                        <td className="max-w-xs px-5 py-4">
                                            <Link
                                                href={`/monitors/${monitor.id}`}
                                                className="text-sm font-semibold text-slate-900 hover:underline"
                                            >
                                                {monitor.name}
                                            </Link>
                                            <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
                                                {monitor.method} {monitor.url}
                                            </p>
                                        </td>
                                        <td className="px-4 py-4">
                                            <MonitorStatusBadge status={monitor.status} />
                                        </td>
                                        <td
                                            className="px-4 py-4 text-slate-400"
                                            title="Uptime history arrives with the monitoring engine."
                                        >
                                            —
                                        </td>
                                        <td className="px-4 py-4 text-slate-600">{responseTime(monitor)}</td>
                                        <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                                            {intervalLabel(monitor.interval_seconds)}
                                        </td>
                                        <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                                            <p>{formatDateTime(monitor.last_checked_at)}</p>
                                            {monitor.is_active && (
                                                <p className="text-xs text-slate-400">
                                                    Next {formatDateTime(monitor.next_check_at)}
                                                </p>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-right whitespace-nowrap">
                                            <Link
                                                href={`/monitors/${monitor.id}/edit`}
                                                className="text-sm font-medium text-slate-600 transition hover:text-slate-900"
                                            >
                                                Edit
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </AppLayout>
    );
}

function responseTime(monitor: Monitor) {
    return monitor.last_response_time_ms === null ? '—' : `${monitor.last_response_time_ms} ms`;
}
