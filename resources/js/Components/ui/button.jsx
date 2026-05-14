import { cn } from '../../lib/utils.js';

const variants = {
    default: 'bg-brand-700 text-white hover:bg-brand-600',
    destructive: 'border border-red-300 text-red-700 hover:bg-red-50',
    outline: 'border border-slate-300 text-slate-800 hover:bg-slate-100',
    secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200',
    ghost: 'text-slate-700 hover:bg-slate-100',
};

export function Button({ as: Component = 'button', className, variant = 'default', size = 'default', ...props }) {
    return (
        <Component
            className={cn(
                'inline-flex min-h-10 items-center justify-center rounded-md text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                size === 'sm' ? 'px-3 py-2' : 'px-4 py-2',
                variants[variant],
                className,
            )}
            {...props}
        />
    );
}
