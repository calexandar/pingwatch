import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLayout from '../../layouts/AppLayout';
import Card from '../../components/Card';
import Icon from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import type { SharedProps } from '../../types';

export default function SettingsIndex() {
    const { auth, currentTeam, currentTeamRole } = usePage<SharedProps>().props;
    const user = auth?.user;

    return (
        <AppLayout title="Settings">
            <Head title="Settings · Pulse" />

            <PageHeader
                title="Settings"
                description="Your account and workspace configuration."
                actions={<StatusBadge status="neutral" label="Account" />}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <Card title="Workspace" description="The team currently in context.">
                        <dl className="divide-y divide-slate-100">
                            <Row label="Name" value={currentTeam?.name ?? '—'} />
                            <Row
                                label="Type"
                                value={
                                    currentTeam ? (currentTeam.is_personal ? 'Personal workspace' : 'Shared team') : '—'
                                }
                            />
                            <Row
                                label="Your role"
                                value={currentTeamRole ? capitalize(currentTeamRole) : '—'}
                                hint={
                                    currentTeamRole === 'member' ? 'Admins and owners can manage the team.' : undefined
                                }
                            />
                            <Row label="Members" value={currentTeam ? 'View team & members' : '—'}>
                                {currentTeam && (
                                    <Link
                                        href={`/teams/${currentTeam.id}`}
                                        className="inline-flex items-center gap-1 text-sm font-medium text-slate-900 underline underline-offset-4"
                                    >
                                        Open workspace
                                        <Icon name="arrow-right" className="size-3.5" />
                                    </Link>
                                )}
                            </Row>
                        </dl>
                    </Card>

                    <Card title="Team management" description="Invitations and role changes arrive in a later phase.">
                        <div className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500 ring-1 ring-slate-200/60">
                                    <Icon name="users" className="size-4" />
                                </span>
                                <div>
                                    <p className="text-sm font-medium text-slate-900">Invite teammates</p>
                                    <p className="mt-0.5 max-w-md text-sm text-slate-500">
                                        Team membership and roles are already modeled. Invitations and member management
                                        will be enabled in the next phase.
                                    </p>
                                </div>
                            </div>
                            <span className="shrink-0">
                                <StatusBadge status="paused" label="Planned" />
                            </span>
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card title="Profile">
                        <dl className="divide-y divide-slate-100">
                            <Row label="Name" value={user?.name ?? '—'} />
                            <Row label="Email" value={user?.email ?? '—'} />
                            <Row label="Account" value={user ? `#${user.id}` : '—'} />
                        </dl>
                    </Card>

                    <Card title="Notifications" description="Alert delivery settings.">
                        <div className="px-5 py-6">
                            <p className="text-sm text-slate-500">
                                Notification channels, quiet hours, and escalation policies will live here.
                            </p>
                            <div className="mt-4">
                                <StatusBadge status="paused" label="Planned" />
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}

function capitalize(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function Row({ label, value, hint, children }: { label: string; value?: string; hint?: string; children?: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="text-right">
                {children ?? <span className="text-sm font-medium text-slate-900">{value}</span>}
                {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
            </dd>
        </div>
    );
}
