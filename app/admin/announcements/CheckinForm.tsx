"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { FormMessage } from "@/components/FormMessage";
import { saveCheckin } from "./actions";

/** ISO string → value for <input type="datetime-local"> in the browser's timezone. */
function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function CheckinForm({ current, details }: { current: string | null; details: string }) {
  const [state, action, pending] = useActionState(saveCheckin, null);
  // Only convert once mounted, so the time uses the browser's timezone, not the server's.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [edited, setEdited] = useState<string | null>(null);
  const local = edited ?? (mounted ? toLocalInput(current) : "");
  const iso = local ? new Date(local).toISOString() : "";

  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <input type="hidden" name="next_checkin_iso" value={iso} />
      <div>
        <label htmlFor="checkin" className="label">Date and time</label>
        <input
          id="checkin"
          type="datetime-local"
          value={local}
          onChange={(e) => setEdited(e.target.value)}
          className="input"
        />
      </div>
      <div>
        <label htmlFor="checkin-details" className="label">Details (optional)</label>
        <textarea
          id="checkin-details"
          name="checkin_details"
          rows={2}
          maxLength={500}
          defaultValue={details}
          placeholder="e.g. Google Meet link, or room number"
          className="input"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Saving…" : "Save check-in"}
        </button>
        {current && (
          <button type="submit" name="clear" value="1" disabled={pending} className="btn-secondary">
            Clear
          </button>
        )}
      </div>
    </form>
  );
}
