import { Head, Link } from '@inertiajs/react';
import AppLayout from '../../layouts/AppLayout';
import { buttonClass } from '../../components/Button';
import MonitorForm from '../../components/MonitorForm';
import PageHeader from '../../components/PageHeader';
import type { Monitor } from '../../types';

interface Props {
    monitor: Monitor;
}

export default function MonitorEdit({ monitor }: Props) {
    return (
        <AppLayout title={`Edit ${monitor.name}`}>
            <Head title={`Edit ${monitor.name} · Pulse`} />

            <PageHeader
                title={`Edit ${monitor.name}`}
                description="Update the endpoint or the rules Pulse uses to judge it."
                actions={
                    <Link href={`/monitors/${monitor.id}`} className={buttonClass('secondary')}>
                        Back to monitor
                    </Link>
                }
            />

            <MonitorForm monitor={monitor} action={`/monitors/${monitor.id}`} method="put" submitLabel="Save changes" />
        </AppLayout>
    );
}
