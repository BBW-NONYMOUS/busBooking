import { cn } from '../../lib/utils.js';

const variants = {
    default: 'bg-slate-950 text-white',
    secondary: 'bg-slate-100 text-slate-700',
    success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    destructive: 'bg-red-50 text-red-700 ring-1 ring-red-200',
};

export function Badge({ className, variant = 'default', ...props }) {
    return (
        <span
            className={cn(
                'inline-flex w-fit items-center rounded-md px-2 py-1 text-xs font-medium capitalize',
                variants[variant],
                className,
            )}
            {...props}
        />
    );
}
