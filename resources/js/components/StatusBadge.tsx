interface Props {
    status: 'operational' | 'degraded' | 'down' | 'paused' | 'neutral';
    label?: string;
}

const styles = {
    operational: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    degraded: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    down: 'bg-red-50 text-red-700 ring-red-600/20',
    paused: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    neutral: 'bg-sky-50 text-sky-700 ring-sky-600/20',
};

const dots = {
    operational: 'bg-emerald-500',
    degraded: 'bg-amber-500',
    down: 'bg-red-500',
    paused: 'bg-slate-400',
    neutral: 'bg-sky-500',
};

export default function StatusBadge({ status, label }: Props) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}
        >
            <span className={`size-1.5 rounded-full ${dots[status]}`} />
            {label ?? status}
        </span>
    );
}
