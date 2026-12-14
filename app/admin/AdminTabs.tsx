"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Students" },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/announcements", label: "Announcements & check-in" },
];

export function AdminTabs() {
  const pathname = usePathname();
  return (
    <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
              active ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
      {/* Plain anchor: this is a file download, not a page. */}
      <a
        href="/admin/export"
        className="ml-auto whitespace-nowrap rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
      >
        ⬇ Export CSV
      </a>
    </nav>
  );
}
