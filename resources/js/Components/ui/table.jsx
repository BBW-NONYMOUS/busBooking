import { cn } from '../../lib/utils.js';

export function Table({ className, ...props }) {
    return (
        <div className="overflow-x-auto">
            <table className={cn('w-full text-left text-sm', className)} {...props} />
        </div>
    );
}

export function TableHeader({ className, ...props }) {
    return <thead className={cn('bg-slate-50 text-slate-600', className)} {...props} />;
}

export function TableBody({ className, ...props }) {
    return <tbody className={cn('divide-y divide-slate-200', className)} {...props} />;
}

export function TableRow({ className, ...props }) {
    return <tr className={cn('align-middle', className)} {...props} />;
}

export function TableHead({ className, ...props }) {
    return <th className={cn('px-5 py-3 font-semibold', className)} {...props} />;
}

export function TableCell({ className, ...props }) {
    return <td className={cn('px-5 py-3', className)} {...props} />;
}
