import type { InputHTMLAttributes, ReactNode } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    hint?: ReactNode;
}

export default function Field({ label, error, hint, id, className = '', ...props }: Props) {
    const inputID = id ?? props.name;

    return (
        <div className="space-y-1.5">
            <label htmlFor={inputID} className="block text-sm font-medium text-slate-700">
                {label}
            </label>
            <input
                id={inputID}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${inputID}-error` : undefined}
                className={`block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-slate-900/10 ${
                    error
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/10'
                        : 'border-slate-300 focus:border-slate-900'
                } ${className}`}
                {...props}
            />
            {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
            {error && (
                <p id={`${inputID}-error`} className="text-xs font-medium text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}
