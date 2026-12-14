"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage";
import { postAnnouncement } from "./actions";

export function AnnouncementForm() {
  const [state, action, pending] = useActionState(postAnnouncement, null);
  return (
    <form action={action} className="space-y-3">
      <FormMessage state={state} />
      <div>
        <label htmlFor="a-title" className="label">Title</label>
        <input id="a-title" name="title" required maxLength={200} className="input" />
      </div>
      <div>
        <label htmlFor="a-body" className="label">Message</label>
        <textarea id="a-body" name="body" rows={4} maxLength={5000} className="input" />
      </div>
      <button type="submit" disabled={pending} className="btn-primary">
        {pending ? "Posting…" : "Post announcement"}
      </button>
    </form>
  );
}
