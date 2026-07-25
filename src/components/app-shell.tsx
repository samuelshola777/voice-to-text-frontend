"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CircleHelp,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Mic,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { Brand } from "@/src/components/brand";
import { ServiceStatus } from "@/src/components/service-status";
import { ThemeToggle } from "@/src/components/theme-toggle";
import { FeedbackModal } from "@/src/components/feedback-modal";
import { useAuth } from "@/src/components/auth-provider";
import type { ReactNode } from "react";

const baseNavigation = [
  { href: "/notes", label: "My notes", icon: LayoutDashboard, exact: true },
  { href: "/notes/new", label: "New recording", icon: Mic, exact: false },
  { href: "/about", label: "How it works", icon: CircleHelp, exact: false },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  function isActive(href: string, exact: boolean) {
    return exact ? pathname === href : pathname.startsWith(href);
  }

  function handleLogout() {
    logout();
    router.replace("/");
  }

  const initials =
    user?.username
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "G";

  const navigation = [
    ...baseNavigation,
    ...(user?.role === "ROLE_ADMIN"
      ? [{ href: "/admin", label: "Admin Portal", icon: ShieldAlert, exact: false }]
      : []),
  ];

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
          <button
            type="button"
            className="sidebar-link"
            onClick={() => setFeedbackOpen(true)}
            style={{ marginTop: "0.5rem" }}
          >
            <MessageSquare aria-hidden="true" />
            <span>Feedback & Complaints</span>
          </button>
        </nav>
        {isAuthenticated ? (
          <button type="button" className="sidebar-link logout-link" onClick={handleLogout}>
            <LogOut aria-hidden="true" />
            <span>Log out</span>
          </button>
        ) : (
          <Link href="/login" className="sidebar-link logout-link">
            <LogIn aria-hidden="true" />
            <span>Log in</span>
          </Link>
        )}
      </aside>

      <div className="app-body">
        <header className="app-header">
          <Brand compact />
          <div className="app-header-actions">
            <ThemeToggle />
            <ServiceStatus />
            {isAuthenticated ? (
              <div className="user-chip">
                <span className="avatar">{initials}</span>
                <span className="user-details">
                  <strong>{user?.username}</strong>
                  <small>{user?.email}</small>
                </span>
              </div>
            ) : (
              <div className="guest-nav-actions" style={{ display: "flex", gap: "0.5rem" }}>
                <Link href="/login" className="button button-secondary">
                  <LogIn aria-hidden="true" /> Log in
                </Link>
                <Link href="/register" className="button button-primary">
                  <UserPlus aria-hidden="true" /> Create account
                </Link>
              </div>
            )}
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
          {isAuthenticated ? (
            <button type="button" className="mobile-nav-link" onClick={handleLogout}>
              <LogOut aria-hidden="true" /><span>Log out</span>
            </button>
          ) : (
            <Link href="/login" className="mobile-nav-link">
              <LogIn aria-hidden="true" /><span>Log in</span>
            </Link>
          )}
        </nav>
        <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
      </div>
    </div>
  );
}

