import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '../../layouts/AppLayout';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Icon from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import type { SharedProps, Team, TeamRole } from '../../types';

interface Props {
    team: Team;
}

const roleOrder: Record<TeamRole, number> = { owner: 0, admin: 1, member: 2 };

const roleStyles: Record<TeamRole, string> = {
    owner: 'bg-slate-900 text-white',
    admin: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20',
    member: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20',
};

export default function TeamShow({ team }: Props) {
    const { currentTeam } = usePage<SharedProps>().props;
    const isCurrent = currentTeam?.id === team.id;
    const memberships = [...(team.memberships ?? [])].sort((a, b) => roleOrder[a.role] - roleOrder[b.role]);

    return (
        <AppLayout title={team.name}>
            <Head title={`${team.name} · Pulse`} />

            <PageHeader
                title={team.name}
                description={
                    team.is_personal
                        ? 'Your personal workspace. Monitors and alerts created here belong to you.'
                        : 'Shared workspace details and membership.'
                }
                actions={
                    isCurrent ? (
                        <StatusBadge status="operational" label="Current workspace" />
                    ) : (
                        <Button variant="secondary" onClick={() => router.post(`/teams/${team.id}/switch`)}>
                            Switch to this team
                        </Button>
                    )
                }
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card title="Workspace details" className="lg:col-span-1">
                    <dl className="divide-y divide-slate-100">
                        <Detail label="Name" value={team.name} />
                        <Detail label="Type" value={team.is_personal ? 'Personal workspace' : 'Shared team'} />
                        <Detail label="Owner" value={team.owner?.name ?? `User #${team.owner_id}`} />
                        <Detail label="Members" value={String(memberships.length)} />
                        <Detail label="Created" value={formatDate(team.created_at)} />
                    </dl>
                </Card>

                <Card title="Members" description="Everyone with access to this workspace." className="lg:col-span-2">
                    <ul className="divide-y divide-slate-100">
                        {memberships.map((membership) => {
                            const member = membership.user;
                            const initials = (member?.name ?? '?')
                                .split(' ')
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((part) => part[0]?.toUpperCase())
                                .join('');

                            return (
                                <li key={membership.id} className="flex items-center justify-between gap-4 px-5 py-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                                            {initials}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-900">
                                                {member?.name ?? `User #${membership.user_id}`}
                                                {member?.id === team.owner_id && (
                                                    <span className="ml-2 text-xs font-normal text-slate-400">
                                                        Owner
                                                    </span>
                                                )}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">{member?.email}</p>
                                        </div>
                                    </div>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${roleStyles[membership.role]}`}
                                    >
                                        {membership.role}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="flex items-start gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                        <Icon name="users" className="mt-0.5 size-3.5 shrink-0" />
                        Invitations and role changes will be enabled in a later phase.
                    </div>
                </Card>
            </div>
        </AppLayout>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between gap-4 px-5 py-3.5">
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="truncate text-sm font-medium text-slate-900">{value}</dd>
        </div>
    );
}

function formatDate(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}
