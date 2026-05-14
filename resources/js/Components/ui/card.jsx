import { cn } from '../../lib/utils.js';

export function Card({ className, ...props }) {
    return (
        <section
            className={cn('rounded-md border border-slate-200 bg-white text-slate-950 shadow-sm', className)}
            {...props}
        />
    );
}

export function CardHeader({ className, ...props }) {
    return <div className={cn('flex flex-col gap-1.5 p-5 sm:p-6', className)} {...props} />;
}

export function CardTitle({ className, ...props }) {
    return <h2 className={cn('text-lg font-semibold leading-none tracking-normal', className)} {...props} />;
}

export function CardDescription({ className, ...props }) {
    return <p className={cn('text-sm text-slate-500', className)} {...props} />;
}

export function CardContent({ className, ...props }) {
    return <div className={cn('p-5 pt-0 sm:p-6 sm:pt-0', className)} {...props} />;
}
