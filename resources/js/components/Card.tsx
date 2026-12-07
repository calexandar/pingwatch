import type { ReactNode } from 'react';

interface Props {
    title?: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}

export default function Card({ title, description, actions, children, className = '' }: Props) {
    return (
        <section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
            {(title || actions) && (
                <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
                    <div>
                        {title && <h2 className="text-sm font-semibold text-slate-900">{title}</h2>}
                        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
                    </div>
                    {actions}
                </header>
            )}
            {children}
        </section>
    );
}
