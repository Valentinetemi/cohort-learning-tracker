import Link from "next/link";
import type { Profile } from "@/lib/types";

export function AppHeader({ profile }: { profile: Profile }) {
  const isAdmin = profile.role === "admin";
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            CL
          </span>
          <span className="truncate font-semibold">Cohort Tracker</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {isAdmin && (
            <>
              <Link href="/dashboard" className="rounded-lg px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100">
                My path
              </Link>
              <Link href="/admin" className="rounded-lg px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100">
                Admin
              </Link>
            </>
          )}
          <form action="/auth/signout" method="post">
            <button type="submit" className="rounded-lg px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-100">
              Log out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
