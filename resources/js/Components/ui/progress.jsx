export function Progress({ value = 0, max = 100 }) {
    const percentage = Math.max(0, Math.min(100, max > 0 ? (Number(value) / Number(max)) * 100 : 0));

    return (
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-brand-700" style={{ width: `${percentage}%` }} />
        </div>
    );
}
