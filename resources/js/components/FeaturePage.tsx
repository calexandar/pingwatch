import { Head } from '@inertiajs/react';
import AppLayout from '../layouts/AppLayout';
import Card from '../components/Card';
import Icon from '../components/Icon';
import type { IconName } from '../components/Icon';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';

interface Props {
    title: string;
    description: string;
    icon: IconName;
    emptyTitle: string;
    emptyDescription: string;
    bullets: string[];
    eyebrow?: string;
}

export default function FeaturePage({
    title,
    description,
    icon,
    emptyTitle,
    emptyDescription,
    bullets,
    eyebrow = 'Coming soon',
}: Props) {
    return (
        <AppLayout title={title}>
            <Head title={`${title} · Pulse`} />

            <PageHeader
                title={title}
                description={description}
                actions={<StatusBadge status="neutral" label={eyebrow} />}
            />

            <Card>
                <div className="flex flex-col items-center px-6 py-16 text-center">
                    <span className="flex size-12 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-sm">
                        <Icon name={icon} className="size-6" />
                    </span>
                    <h2 className="mt-5 text-base font-semibold text-slate-900">{emptyTitle}</h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{emptyDescription}</p>

                    <ul className="mt-7 grid w-full max-w-xl gap-2 text-left sm:grid-cols-2">
                        {bullets.map((bullet) => (
                            <li
                                key={bullet}
                                className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                            >
                                <Icon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                                {bullet}
                            </li>
                        ))}
                    </ul>

                    <p className="mt-7 text-xs text-slate-400">
                        This area is scaffolded and will light up as monitoring features ship.
                    </p>
                </div>
            </Card>
        </AppLayout>
    );
}
