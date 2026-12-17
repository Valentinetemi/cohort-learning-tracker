import { STATUS_LABEL } from "@/lib/constants";
import type { ProgressStatus } from "@/lib/types";

const STYLES: Record<ProgressStatus, string> = {
  not_started: "bg-slate-100 text-slate-600",
  in_progress: "bg-amber-100 text-amber-800",
  completed: "bg-emerald-100 text-emerald-800",
  skipped: "bg-sky-100 text-sky-800",
};

export function StatusBadge({ status }: { status: ProgressStatus }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
