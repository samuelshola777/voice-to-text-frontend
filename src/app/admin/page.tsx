"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Database,
  FileAudio,
  HardDrive,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { InlineAlert, Spinner } from "@/src/components/ui";
import { api, getErrorMessage } from "@/src/lib/api";
import { formatDate, formatFileSize } from "@/src/lib/format";
import type { AdminNoteItem, AdminStats, AdminUserItem } from "@/src/types";

export default function AdminPortalPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [notes, setNotes] = useState<AdminNoteItem[]>([]);
  const [activeTab, setActiveTab] = useState<"notes" | "users">("notes");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsResp, usersResp, notesResp] = await Promise.all([
        api.adminGetStats(),
        api.adminGetUsers(),
        api.adminGetNotes(),
      ]);
      setStats(statsResp);
      setUsers(usersResp);
      setNotes(notesResp);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadAdminData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadAdminData]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        `${n.title} ${n.content} ${n.ownerUsername} ${n.ownerEmail}`
          .toLowerCase()
          .includes(q),
    );
  }, [notes, search]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${u.username} ${u.email} ${u.role}`.toLowerCase().includes(q),
    );
  }, [users, search]);

  return (
    <div className="admin-portal-page" style={{ paddingBottom: "3rem" }}>
      <header className="page-heading-row" style={{ marginBottom: "1.5rem" }}>
        <div>
          <span className="page-kicker" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
            <ShieldCheck aria-hidden="true" size={16} /> Admin Portal
          </span>
          <h1>System Overview & Directory</h1>
          <p>Monitor system usage, manage users, and inspect all voice notes across VoxNote.</p>
        </div>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => void loadAdminData()}
          disabled={loading}
        >
          <RefreshCw aria-hidden="true" /> Refresh Data
        </button>
      </header>

      {error && (
        <div style={{ marginBottom: "1.5rem" }}>
          <InlineAlert>{error}</InlineAlert>
        </div>
      )}

      {/* Analytics Metric Cards */}
      <div
        className="admin-stats-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid var(--primary, #6256d9)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Total Users</span>
            <Users aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "2rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : stats?.totalUsers.toLocaleString() ?? 0}
          </strong>
        </div>

        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid #10b981" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Total Voice Notes</span>
            <Database aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "2rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : stats?.totalNotes.toLocaleString() ?? 0}
          </strong>
        </div>

        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid #f59e0b" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Audio Files</span>
            <FileAudio aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "2rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : stats?.totalFiles.toLocaleString() ?? 0}
          </strong>
        </div>

        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid #ec4899" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Storage Used</span>
            <HardDrive aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "2rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : formatFileSize(stats?.totalStorageBytes ?? 0)}
          </strong>
        </div>
      </div>

      {/* Directory Section */}
      <section className="recording-card" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "1rem" }}>
          <div className="mode-tabs" role="tablist" style={{ margin: 0 }}>
            <button
              type="button"
              className={activeTab === "notes" ? "active" : ""}
              onClick={() => setActiveTab("notes")}
            >
              <Database aria-hidden="true" /> All System Notes ({notes.length})
            </button>
            <button
              type="button"
              className={activeTab === "users" ? "active" : ""}
              onClick={() => setActiveTab("users")}
            >
              <Users aria-hidden="true" /> Users Directory ({users.length})
            </button>
          </div>

          <label className="search-field" style={{ minWidth: "260px" }}>
            <Search aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={activeTab === "notes" ? "Search titles, text, owners…" : "Search usernames or emails…"}
            />
          </label>
        </div>

        {loading ? (
          <div className="center-loader" style={{ padding: "3rem" }}>
            <Spinner />
            <span>Loading admin database records…</span>
          </div>
        ) : activeTab === "notes" ? (
          filteredNotes.length === 0 ? (
            <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "2rem" }}>No notes match search.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid var(--border)", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                    <th style={{ padding: "0.75rem" }}>Note Title</th>
                    <th style={{ padding: "0.75rem" }}>Owner</th>
                    <th style={{ padding: "0.75rem" }}>Audio</th>
                    <th style={{ padding: "0.75rem" }}>Transcript Preview</th>
                    <th style={{ padding: "0.75rem" }}>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNotes.map((n) => (
                    <tr key={n.id} style={{ borderBottom: "1px solid var(--border)", fontSize: "0.9rem" }}>
                      <td style={{ padding: "0.75rem", fontWeight: 600 }}>{n.title}</td>
                      <td style={{ padding: "0.75rem" }}>
                        <div><strong>{n.ownerUsername}</strong></div>
                        <small style={{ color: "var(--text-muted)" }}>{n.ownerEmail}</small>
                      </td>
                      <td style={{ padding: "0.75rem" }}>
                        {n.audioUrl ? (
                          <audio src={n.audioUrl} controls style={{ height: "32px", maxWidth: "160px" }} />
                        ) : (
                          <small style={{ color: "var(--text-muted)" }}>No Audio</small>
                        )}
                      </td>
                      <td style={{ padding: "0.75rem", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {n.content}
                      </td>
                      <td style={{ padding: "0.75rem", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                        {formatDate(n.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredUsers.length === 0 ? (
          <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "2rem" }}>No users match search.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border)", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                  <th style={{ padding: "0.75rem" }}>Username</th>
                  <th style={{ padding: "0.75rem" }}>Email</th>
                  <th style={{ padding: "0.75rem" }}>Role</th>
                  <th style={{ padding: "0.75rem" }}>Notes Count</th>
                  <th style={{ padding: "0.75rem" }}>Joined Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id} style={{ borderBottom: "1px solid var(--border)", fontSize: "0.9rem" }}>
                    <td style={{ padding: "0.75rem", fontWeight: 600 }}>{u.username}</td>
                    <td style={{ padding: "0.75rem" }}>{u.email}</td>
                    <td style={{ padding: "0.75rem" }}>
                      <span className="status-tag" style={{ background: u.role === "ROLE_ADMIN" ? "var(--primary-soft)" : "var(--surface-soft)", color: u.role === "ROLE_ADMIN" ? "var(--primary)" : "inherit" }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem", fontWeight: 600 }}>{u.noteCount} notes</td>
                    <td style={{ padding: "0.75rem", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
