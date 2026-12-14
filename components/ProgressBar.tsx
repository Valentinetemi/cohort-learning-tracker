export function ProgressBar({ percent, size = "md" }: { percent: number; size?: "sm" | "md" }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full overflow-hidden rounded-full bg-slate-200 ${size === "sm" ? "h-1.5" : "h-3"}`}
    >
      <div
        className={`h-full rounded-full transition-all ${clamped === 100 ? "bg-emerald-500" : "bg-brand-500"}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
