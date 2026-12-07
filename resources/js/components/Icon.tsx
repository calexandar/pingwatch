import type { ReactNode } from 'react';

export type IconName =
    | 'overview'
    | 'monitors'
    | 'incidents'
    | 'status-pages'
    | 'integrations'
    | 'settings'
    | 'menu'
    | 'close'
    | 'plus'
    | 'chevron-down'
    | 'check'
    | 'arrow-right'
    | 'users'
    | 'logout'
    | 'activity'
    | 'globe'
    | 'plug'
    | 'bell'
    | 'search'
    | 'team';

const paths: Record<IconName, ReactNode> = {
    overview: (
        <>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </>
    ),
    monitors: <path d="M3 12h4l2.5-7 4 14 2.5-7H21" />,
    incidents: (
        <>
            <path d="M12 3 2.8 19.2A1.7 1.7 0 0 0 4.3 22h15.4a1.7 1.7 0 0 0 1.5-2.8L12 3Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
        </>
    ),
    'status-pages': (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8M3.6 15h16.8" />
            <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z" />
        </>
    ),
    integrations: (
        <>
            <path d="M9 3v4M15 3v4" />
            <path d="M7 7h10v4a5 5 0 0 1-10 0V7Z" />
            <path d="M12 16v5" />
        </>
    ),
    settings: (
        <>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
        </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    plus: <path d="M12 5v14M5 12h14" />,
    'chevron-down': <path d="m6 9 6 6 6-6" />,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    'arrow-right': <path d="M4 12h16m-6-6 6 6-6 6" />,
    users: (
        <>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </>
    ),
    logout: (
        <>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5M21 12H9" />
        </>
    ),
    activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
    globe: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18Z" />
        </>
    ),
    plug: (
        <>
            <path d="M12 22v-5" />
            <path d="M9 8V2M15 8V2" />
            <path d="M6 8h12v3a6 6 0 0 1-12 0V8Z" />
        </>
    ),
    bell: (
        <>
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </>
    ),
    search: (
        <>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </>
    ),
    team: (
        <>
            <rect x="3" y="7" width="18" height="13" rx="2" />
            <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </>
    ),
};

export default function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {paths[name]}
        </svg>
    );
}
