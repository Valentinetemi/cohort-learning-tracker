import { AppHeader } from "@/components/AppHeader";
import { requireAdmin } from "@/lib/auth";
import { AdminTabs } from "./AdminTabs";

export const metadata = { title: "Admin · Cohort Learning Tracker" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireAdmin();
  return (
    <>
      <AppHeader profile={profile} />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        <AdminTabs />
        {children}
      </main>
    </>
  );
}
