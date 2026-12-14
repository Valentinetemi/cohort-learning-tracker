"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage";
import type { Submission } from "@/lib/types";
import { saveSubmission } from "./actions";

export function SubmissionForm({ submission }: { submission: Submission | null }) {
  const [state, action, pending] = useActionState(saveSubmission, null);

  return (
    <form action={action} className="card space-y-3 border-brand-100 bg-brand-50/40 p-4 sm:p-5">
      <div>
        <h3 className="text-base font-semibold">Submit your final project</h3>
        <p className="text-sm text-slate-600">You can update these links any time.</p>
      </div>
      <FormMessage state={state} />
      <div>
        <label htmlFor="repo_url" className="label">GitHub repo URL</label>
        <input
          id="repo_url"
          name="repo_url"
          type="url"
          inputMode="url"
          defaultValue={submission?.repo_url ?? ""}
          placeholder="https://github.com/you/your-project"
          className="input"
        />
      </div>
      <div>
        <label htmlFor="demo_url" className="label">Live demo URL</label>
        <input
          id="demo_url"
          name="demo_url"
          type="url"
          inputMode="url"
          defaultValue={submission?.demo_url ?? ""}
          placeholder="https://your-project.vercel.app"
          className="input"
        />
      </div>
      <button type="submit" disabled={pending} className="btn-primary w-full sm:w-auto">
        {pending ? "Saving…" : "Save project links"}
      </button>
    </form>
  );
}
