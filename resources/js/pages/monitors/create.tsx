import { Head, Link } from '@inertiajs/react';
import AppLayout from '../../layouts/AppLayout';
import { buttonClass } from '../../components/Button';
import MonitorForm from '../../components/MonitorForm';
import PageHeader from '../../components/PageHeader';

export default function MonitorCreate() {
    return (
        <AppLayout title="New monitor">
            <Head title="New monitor · Pulse" />

            <PageHeader
                title="New monitor"
                description="Choose a URL and the schedule Pulse should use to check it."
                actions={
                    <Link href="/monitors" className={buttonClass('secondary')}>
                        Back to monitors
                    </Link>
                }
            />

            <MonitorForm action="/monitors" method="post" submitLabel="Create monitor" />
        </AppLayout>
    );
}
