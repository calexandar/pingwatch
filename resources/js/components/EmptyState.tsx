import type { ReactNode } from 'react';

interface Props {
    title: string;
    description: string;
    icon?: ReactNode;
    actions?: ReactNode;
}

export default function EmptyState({ title, description, icon, actions }: Props) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            {icon && (
                <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    {icon}
                </div>
            )}
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
            {actions && <div className="mt-5">{actions}</div>}
        </div>
    );
}
