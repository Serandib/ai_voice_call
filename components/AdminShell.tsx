"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/companies", label: "Companies" },
  { href: "/admin/calls", label: "Calls" },
  { href: "/admin/requests", label: "Requests" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="side">
        <Link href="/admin" className="brand">
          <span className="mark">F</span>
          <strong>Desk admin</strong>
        </Link>
        {links.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <Link key={link.href} href={link.href} className={active ? "active" : ""}>
              {link.label}
            </Link>
          );
        })}
        <div className="spacer" />
        <Link href="/">Open the lines</Link>
        <button type="button" onClick={signOut}>
          Sign out
        </button>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
