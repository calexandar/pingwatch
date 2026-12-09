export function intervalLabel(seconds: number): string {
    const labels: Record<number, string> = {
        30: '30 seconds',
        60: '1 minute',
        300: '5 minutes',
        900: '15 minutes',
        1800: '30 minutes',
        3600: '60 minutes',
    };

    return labels[seconds] ?? `${seconds} seconds`;
}

export function formatDateTime(value: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}
