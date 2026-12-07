import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '../layouts/AppLayout';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import type { IconName } from '../components/Icon';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import type { SharedProps } from '../types';

export default function Dashboard() {
    const { currentTeam, teams = [] } = usePage<SharedProps>().props;

    const stats: { label: string; value: string; hint: string; icon: IconName }[] = [
        { label: 'Monitors', value: '0', hint: 'No monitors yet', icon: 'monitors' },
        { label: 'Uptime (24h)', value: '—', hint: 'Waiting for data', icon: 'activity' },
        { label: 'Open incidents', value: '0', hint: 'All clear', icon: 'incidents' },
        { label: 'Avg. response', value: '—', hint: 'No checks recorded', icon: 'globe' },
    ];

    return (
        <AppLayout title="Overview">
            <Head title="Overview · Pulse" />

            <PageHeader
                title="Overview"
                description={
                    currentTeam
                        ? `The health of everything in ${currentTeam.name}, at a glance.`
                        : 'The health of your monitors, at a glance.'
                }
                actions={<StatusBadge status="operational" label="All systems operational" />}
            >
                {currentTeam && (
                    <p className="mt-2 text-xs text-slate-500">
                        {currentTeam.is_personal ? 'Personal workspace' : 'Team workspace'} · {teams.length}{' '}
                        {teams.length === 1 ? 'team' : 'teams'} available
                    </p>
                )}
            </PageHeader>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                            <span className="flex size-8 items-center justify-center rounded-lg bg-slate-50 text-slate-400 ring-1 ring-slate-200/60">
                                <Icon name={stat.icon} className="size-4" />
                            </span>
                        </div>
                        <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                            {stat.value}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">{stat.hint}</p>
                    </div>
                ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Card
                    title="Monitors"
                    description="Endpoints Pulse checks on a schedule."
                    className="xl:col-span-2"
                    actions={
                        <Link
                            href="/monitors"
                            className="text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline"
                        >
                            View all
                        </Link>
                    }
                >
                    <EmptyState
                        icon={<Icon name="monitors" className="size-5" />}
                        title="No monitors yet"
                        description="Add your first monitor to start tracking uptime, response time, and outages."
                        actions={
                            <Link
                                href="/monitors"
                                className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                            >
                                <Icon name="plus" className="size-4" />
                                Set up a monitor
                            </Link>
                        }
                    />
                </Card>

                <Card title="System status" description="Pulse platform health.">
                    <ul className="divide-y divide-slate-100">
                        <StatusRow label="Monitoring engine" status="operational" />
                        <StatusRow label="Scheduler" status="operational" />
                        <StatusRow label="Notifications" status="operational" />
                        <StatusRow label="Status pages" status="operational" />
                    </ul>
                    <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
                        Last checked just now
                    </div>
                </Card>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
                <Card
                    title="Recent activity"
                    description="Incidents and checks will appear here."
                    className="xl:col-span-2"
                >
                    <EmptyState
                        icon={<Icon name="bell" className="size-5" />}
                        title="Nothing to report"
                        description="Once your monitors are running, this timeline will show incidents, recoveries, and team activity."
                    />
                </Card>

                <Card title="Get started" description="Three steps to a monitored app.">
                    <ol className="divide-y divide-slate-100">
                        <Step done title="Create your account" description="You're signed in and ready." />
                        <Step
                            done={Boolean(currentTeam)}
                            title="Choose a workspace"
                            description={currentTeam ? `Using ${currentTeam.name}.` : 'Create or join a team.'}
                        />
                        <Step title="Add your first monitor" description="Point Pulse at a URL or API." />
                    </ol>
                </Card>
            </div>
        </AppLayout>
    );
}

function StatusRow({ label, status }: { label: string; status: 'operational' | 'degraded' | 'down' }) {
    return (
        <li className="flex items-center justify-between px-5 py-3">
            <span className="text-sm text-slate-600">{label}</span>
            <StatusBadge status={status} />
        </li>
    );
}

function Step({ title, description, done = false }: { title: string; description: string; done?: boolean }) {
    return (
        <li className="flex gap-3 px-5 py-4">
            <span
                className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ring-1 ${
                    done
                        ? 'bg-emerald-50 text-emerald-600 ring-emerald-500/30'
                        : 'bg-slate-50 text-slate-400 ring-slate-300'
                }`}
            >
                {done ? (
                    <Icon name="check" className="size-3" />
                ) : (
                    <span className="size-1.5 rounded-full bg-slate-300" />
                )}
            </span>
            <div>
                <p className={`text-sm font-medium ${done ? 'text-slate-500' : 'text-slate-900'}`}>{title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
            </div>
        </li>
    );
}
