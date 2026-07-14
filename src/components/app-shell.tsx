"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CircleHelp,
  LayoutDashboard,
  LogOut,
  Mic,
} from "lucide-react";
import { Brand } from "@/src/components/brand";
import { ServiceStatus } from "@/src/components/service-status";
import { useAuth } from "@/src/components/auth-provider";
import type { ReactNode } from "react";

const navigation = [
  { href: "/notes", label: "My notes", icon: LayoutDashboard, exact: true },
  { href: "/notes/new", label: "New recording", icon: Mic, exact: false },
  { href: "/about", label: "How it works", icon: CircleHelp, exact: false },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  function isActive(href: string, exact: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  function handleLogout() {
    logout();
    router.replace("/");
  }

  const initials = user?.username
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <nav className="sidebar-nav" aria-label="Application navigation">
          {navigation.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              className={`sidebar-link ${isActive(href, exact) ? "active" : ""}`}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <button type="button" className="sidebar-link logout-link" onClick={handleLogout}>
          <LogOut aria-hidden="true" />
          <span>Log out</span>
        </button>
      </aside>

      <div className="app-body">
        <header className="app-header">
          <Brand compact />
          <div className="app-header-actions">
            <ServiceStatus />
            <div className="user-chip">
              <span className="avatar">{initials}</span>
              <span className="user-details">
                <strong>{user?.username}</strong>
                <small>{user?.email}</small>
              </span>
            </div>
          </div>
        </header>
        <main className="app-content">{children}</main>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navigation.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              className={`mobile-nav-link ${isActive(href, exact) ? "active" : ""}`}
            >
              <Icon aria-hidden="true" />
              <span>{label === "New recording" ? "Record" : label === "How it works" ? "About" : "Notes"}</span>
            </Link>
          ))}
          <button type="button" className="mobile-nav-link" onClick={handleLogout}>
            <LogOut aria-hidden="true" /><span>Log out</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
