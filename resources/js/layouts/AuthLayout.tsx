import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Icon from '../components/Icon';

interface Props {
    title: string;
    description?: string;
    children: ReactNode;
    footer?: ReactNode;
}

export default function AuthLayout({ title, description, children, footer }: Props) {
    return (
        <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
            <aside className="relative hidden overflow-hidden bg-slate-950 p-10 lg:flex lg:flex-col lg:justify-between">
                <div
                    className="pointer-events-none absolute inset-0 opacity-60"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 20% 10%, rgba(56,189,248,0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(16,185,129,0.18), transparent 40%)',
                    }}
                />

                <Link href="/" className="relative flex items-center gap-2.5 text-white">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                        <Icon name="activity" className="size-5 text-emerald-400" />
                    </span>
                    <span className="text-lg font-semibold tracking-tight">Pulse</span>
                </Link>

                <div className="relative max-w-sm">
                    <p className="text-xs font-semibold tracking-[0.18em] text-emerald-400 uppercase">
                        Uptime monitoring
                    </p>
                    <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white">
                        Know the moment something breaks.
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-slate-400">
                        Monitor your endpoints, catch incidents early, and keep your customers informed from one calm
                        dashboard.
                    </p>

                    <div className="mt-10 space-y-3">
                        <MockMonitor name="api.pulse.app" url="/v1/health" status="operational" latency="42ms" />
                        <MockMonitor name="pulse.app" url="/" status="operational" latency="118ms" />
                        <MockMonitor name="status.pulse.app" url="/status" status="degraded" latency="486ms" />
                    </div>
                </div>

                <p className="relative text-xs text-slate-500">Pulse keeps watch so you don't have to.</p>
            </aside>

            <main className="flex min-h-screen flex-col justify-center px-6 py-12 sm:px-10 lg:px-16">
                <div className="mx-auto w-full max-w-md">
                    <Link href="/" className="mb-10 flex items-center gap-2.5 text-slate-900 lg:hidden">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-slate-900">
                            <Icon name="activity" className="size-5 text-emerald-400" />
                        </span>
                        <span className="text-lg font-semibold tracking-tight">Pulse</span>
                    </Link>

                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
                    {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}

                    <div className="mt-8">{children}</div>

                    {footer && <div className="mt-8 text-sm text-slate-500">{footer}</div>}
                </div>
            </main>
        </div>
    );
}

function MockMonitor({
    name,
    url,
    status,
    latency,
}: {
    name: string;
    url: string;
    status: 'operational' | 'degraded';
    latency: string;
}) {
    return (
        <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur">
            <div className="flex items-center gap-3">
                <span
                    className={`size-2 rounded-full ${status === 'operational' ? 'bg-emerald-400' : 'bg-amber-400'}`}
                />
                <div>
                    <p className="text-sm font-medium text-white">{name}</p>
                    <p className="text-xs text-slate-400">{url}</p>
                </div>
            </div>
            <span className="text-xs font-medium text-slate-300 tabular-nums">{latency}</span>
        </div>
    );
}
