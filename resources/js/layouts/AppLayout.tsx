import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import Icon from '../components/Icon';
import type { IconName } from '../components/Icon';
import type { SharedProps, Team, User } from '../types';

interface Props {
    title?: string;
    children: ReactNode;
}

interface NavItem {
    label: string;
    href: string;
    icon: IconName;
    exact?: boolean;
}

const groups: { label: string; items: NavItem[] }[] = [
    {
        label: 'Monitoring',
        items: [
            { label: 'Overview', href: '/dashboard', icon: 'overview', exact: true },
            { label: 'Monitors', href: '/monitors', icon: 'monitors' },
            { label: 'Incidents', href: '/incidents', icon: 'incidents' },
        ],
    },
    {
        label: 'Communicate',
        items: [
            { label: 'Status Pages', href: '/status-pages', icon: 'status-pages' },
            { label: 'Integrations', href: '/integrations', icon: 'integrations' },
        ],
    },
    {
        label: 'Manage',
        items: [{ label: 'Settings', href: '/settings', icon: 'settings' }],
    },
];

export default function AppLayout({ title, children }: Props) {
    const page = usePage<SharedProps>();
    const { auth, currentTeam, teams = [], status } = page.props;
    const pathname = page.url.split('?')[0];
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    const user = auth?.user;
    const initials = (user?.name ?? '?')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');

    return (
        <div className="min-h-screen bg-slate-50">
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-sm lg:hidden"
                />
            )}

            <Sidebar
                pathname={pathname}
                currentTeam={currentTeam}
                teams={teams}
                user={user}
                initials={initials}
                open={mobileOpen}
                onNavigate={() => setMobileOpen(false)}
            />

            <div className="lg:pl-64">
                <div className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="rounded-md p-2 text-slate-600 transition hover:bg-slate-100"
                        aria-label="Open navigation"
                    >
                        <Icon name="menu" />
                    </button>
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <Icon name="activity" className="size-4 text-emerald-500" />
                        {title ?? 'Pulse'}
                    </span>
                    <div className="flex size-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                        {initials}
                    </div>
                </div>

                <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
                    {status && (
                        <div className="mb-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                            <Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                            <p>{status}</p>
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}

function Sidebar({
    pathname,
    currentTeam,
    teams,
    user,
    initials,
    open,
    onNavigate,
}: {
    pathname: string;
    currentTeam?: Team | null;
    teams: Team[];
    user?: User;
    initials: string;
    open: boolean;
    onNavigate: () => void;
}) {
    return (
        <aside
            className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-slate-300 transition-transform duration-200 lg:translate-x-0 ${
                open ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
            <div className="flex h-16 items-center justify-between px-5">
                <Link href="/dashboard" className="flex items-center gap-2.5" onClick={onNavigate}>
                    <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/10">
                        <Icon name="activity" className="size-4 text-emerald-400" />
                    </span>
                    <span className="text-base font-semibold tracking-tight text-white">Pulse</span>
                </Link>
                <button
                    type="button"
                    onClick={onNavigate}
                    aria-label="Close navigation"
                    className="rounded-md p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
                >
                    <Icon name="close" className="size-4" />
                </button>
            </div>

            <div className="px-3">
                <TeamSwitcher currentTeam={currentTeam} teams={teams} />
            </div>

            <nav className="mt-6 flex-1 space-y-6 overflow-y-auto px-3 pb-4">
                {groups.map((group) => (
                    <div key={group.label}>
                        <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                            {group.label}
                        </p>
                        <ul className="space-y-0.5">
                            {group.items.map((item) => {
                                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);

                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            onClick={onNavigate}
                                            aria-current={active ? 'page' : undefined}
                                            className={`group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                                                active
                                                    ? 'bg-white/10 text-white shadow-inner'
                                                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                            }`}
                                        >
                                            <Icon
                                                name={item.icon}
                                                className={`size-[18px] ${active ? 'text-emerald-400' : 'text-slate-500 group-hover:text-slate-300'}`}
                                            />
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-3">
                <div className="rounded-lg bg-white/[0.03] p-3">
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/20">
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
                            <p className="truncate text-xs text-slate-500">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-white/10 px-2 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                    >
                        <Icon name="logout" className="size-3.5" />
                        Log out
                    </button>
                </div>
            </div>
        </aside>
    );
}

function TeamSwitcher({ currentTeam, teams }: { currentTeam?: Team | null; teams: Team[] }) {
    if (!teams.length) {
        return null;
    }

    return (
        <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <span className="flex size-5 items-center justify-center rounded bg-emerald-500/15">
                    <Icon name="team" className="size-3 text-emerald-300" />
                </span>
            </div>
            <select
                aria-label="Current team"
                value={currentTeam?.id ?? ''}
                onChange={(event) => router.post(`/teams/${event.target.value}/switch`)}
                className="w-full appearance-none rounded-md border border-white/10 bg-white/[0.04] py-2 pr-9 pl-10 text-sm font-medium text-white outline-none transition hover:bg-white/[0.07] focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
            >
                {teams.map((team) => (
                    <option key={team.id} value={team.id} className="bg-slate-900 text-white">
                        {team.name}
                        {team.is_personal ? ' (Personal)' : ''}
                    </option>
                ))}
            </select>
            <Icon
                name="chevron-down"
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500"
            />
        </div>
    );
}
