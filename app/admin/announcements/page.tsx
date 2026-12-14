import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import type { Announcement, AppSettings } from "@/lib/types";
import { deleteAnnouncement } from "./actions";
import { AnnouncementForm } from "./AnnouncementForm";
import { CheckinForm } from "./CheckinForm";

export default async function AdminAnnouncementsPage() {
  const { supabase } = await requireAdmin();
  const [announcementsRes, settingsRes] = await Promise.all([
    supabase.from("announcements").select("*").order("created_at", { ascending: false }),
    supabase.from("app_settings").select("next_checkin_at, checkin_details").eq("id", 1).maybeSingle<AppSettings>(),
  ]);
  const announcements = (announcementsRes.data ?? []) as Announcement[];
  const settings = settingsRes.data;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="card space-y-3 p-4 sm:p-5">
        <h2 className="text-lg font-bold">Next check-in</h2>
        <p className="text-sm text-slate-600">
          Currently:{" "}
          <span className="font-semibold">
            {settings?.next_checkin_at ? formatDateTime(settings.next_checkin_at) : "not set"}
          </span>
        </p>
        <CheckinForm current={settings?.next_checkin_at ?? null} details={settings?.checkin_details ?? ""} />
      </section>

      <section className="card space-y-3 p-4 sm:p-5">
        <h2 className="text-lg font-bold">Post an announcement</h2>
        <AnnouncementForm />
      </section>

      <section className="space-y-2 lg:col-span-2">
        <h2 className="text-lg font-bold">Posted announcements</h2>
        {announcements.length === 0 && <p className="text-sm text-slate-500">None yet.</p>}
        {announcements.map((a) => (
          <div key={a.id} className="card flex items-start justify-between gap-3 p-4">
            <div className="min-w-0">
              <p className="font-semibold">{a.title}</p>
              {a.body && <p className="whitespace-pre-line text-sm text-slate-700">{a.body}</p>}
              <p className="mt-1 text-xs text-slate-400">{formatDateTime(a.created_at)}</p>
            </div>
            <form action={deleteAnnouncement}>
              <input type="hidden" name="id" value={a.id} />
              <ConfirmSubmit message="Delete this announcement?" className="btn-danger px-3 py-1.5">
                Delete
              </ConfirmSubmit>
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}
