import StatusBadge from './StatusBadge';
import type { MonitorStatus } from '../types';

const statuses: Record<
    MonitorStatus,
    { tone: 'operational' | 'degraded' | 'down' | 'paused' | 'neutral'; label: string }
> = {
    pending: { tone: 'neutral', label: 'Pending' },
    up: { tone: 'operational', label: 'Up' },
    degraded: { tone: 'degraded', label: 'Degraded' },
    down: { tone: 'down', label: 'Down' },
    paused: { tone: 'paused', label: 'Paused' },
};

export default function MonitorStatusBadge({ status }: { status: MonitorStatus }) {
    const { tone, label } = statuses[status] ?? statuses.pending;

    return <StatusBadge status={tone} label={label} />;
}
