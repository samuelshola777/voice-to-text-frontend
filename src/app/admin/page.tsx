"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Database,
  FileAudio,
  HardDrive,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { InlineAlert, Spinner } from "@/src/components/ui";
import { api, getErrorMessage } from "@/src/lib/api";
import { formatDate, formatFileSize } from "@/src/lib/format";
import type {
  AdminNoteItem,
  AdminStats,
  AdminUserItem,
  FeedbackItem,
  FeedbackStats,
} from "@/src/types";

export default function AdminPortalPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [notes, setNotes] = useState<AdminNoteItem[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [feedbackStats, setFeedbackStats] = useState<FeedbackStats | null>(null);

  const [activeTab, setActiveTab] = useState<"notes" | "users" | "feedback">("notes");
  const [feedbackFilter, setFeedbackFilter] = useState<"ALL" | "REVIEW" | "COMPLAINT" | "FEATURE_REQUEST">("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsResp, usersResp, notesResp, feedbackResp, feedbackStatsResp] = await Promise.all([
        api.adminGetStats(),
        api.adminGetUsers(),
        api.adminGetNotes(),
        api.adminGetFeedback(0, 100),
        api.adminGetFeedbackStats().catch(() => null),
      ]);
      setStats(statsResp);
      setUsers(usersResp);
      setNotes(notesResp);
      setFeedbackList(feedbackResp.content);
      setFeedbackStats(feedbackStatsResp);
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

  async function handleToggleResolved(item: FeedbackItem) {
    const nextStatus = item.status === "RESOLVED" ? "NEW" : "RESOLVED";
    setUpdatingId(item.id);
    try {
      const updated = await api.adminUpdateFeedbackStatus(item.id, nextStatus);
      setFeedbackList((prev) =>
        prev.map((f) => (f.id === updated.id ? updated : f)),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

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

  const filteredFeedback = useMemo(() => {
    let list = feedbackList;
    if (feedbackFilter !== "ALL") {
      list = list.filter((f) => f.type === feedbackFilter);
    }
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (f) =>
        `${f.subject} ${f.message} ${f.username} ${f.userEmail} ${f.type}`
          .toLowerCase()
          .includes(q),
    );
  }, [feedbackList, feedbackFilter, search]);

  return (
    <div className="admin-portal-page" style={{ paddingBottom: "3rem" }}>
      <header className="page-heading-row" style={{ marginBottom: "1.5rem" }}>
        <div>
          <span className="page-kicker" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
            <ShieldCheck aria-hidden="true" size={16} /> Admin Portal
          </span>
          <h1>System Overview & Directory</h1>
          <p>Monitor system usage, inspect notes, manage users, and review user complaints.</p>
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
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid var(--primary, #6256d9)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Total Users</span>
            <Users aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "1.75rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : stats?.totalUsers.toLocaleString() ?? 0}
          </strong>
        </div>

        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid #10b981" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Total Notes</span>
            <Database aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "1.75rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : stats?.totalNotes.toLocaleString() ?? 0}
          </strong>
        </div>

        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid #f59e0b" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Reviews & Complaints</span>
            <MessageSquare aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "1.75rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : feedbackStats?.totalFeedback ?? feedbackList.length}
          </strong>
          {feedbackStats && (
            <small style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
              {feedbackStats.pendingAction} pending • ⭐ {feedbackStats.averageRating}/5 avg
            </small>
          )}
        </div>

        <div className="note-card" style={{ padding: "1.25rem", borderLeft: "4px solid #ec4899" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "var(--text-muted)", fontSize: "0.875rem", fontWeight: 600 }}>Storage Used</span>
            <HardDrive aria-hidden="true" />
          </div>
          <strong style={{ fontSize: "1.75rem", display: "block", marginTop: "0.5rem" }}>
            {loading ? "…" : formatFileSize(stats?.totalStorageBytes ?? 0)}
          </strong>
        </div>
      </div>

      {/* Main Directory & Feedback Section */}
      <section className="recording-card" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "1rem" }}>
          <div className="mode-tabs" role="tablist" style={{ margin: 0 }}>
            <button
              type="button"
              className={activeTab === "notes" ? "active" : ""}
              onClick={() => setActiveTab("notes")}
            >
              <Database aria-hidden="true" /> System Notes ({notes.length})
            </button>

            <button
              type="button"
              className={activeTab === "users" ? "active" : ""}
              onClick={() => setActiveTab("users")}
            >
              <Users aria-hidden="true" /> Users Directory ({users.length})
            </button>

            <button
              type="button"
              className={activeTab === "feedback" ? "active" : ""}
              onClick={() => setActiveTab("feedback")}
            >
              <MessageSquare aria-hidden="true" /> Reviews & Complaints ({feedbackList.length})
            </button>
          </div>

          <label className="search-field" style={{ minWidth: "260px" }}>
            <Search aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search records…"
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
        ) : activeTab === "users" ? (
          filteredUsers.length === 0 ? (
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
          )
        ) : (
          /* Feedback & Complaints Tab */
          <div>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              {(["ALL", "REVIEW", "COMPLAINT", "FEATURE_REQUEST"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className="button button-secondary"
                  style={{
                    padding: "0.4rem 0.8rem",
                    fontSize: "0.825rem",
                    background: feedbackFilter === filter ? "var(--primary)" : undefined,
                    color: feedbackFilter === filter ? "#fff" : undefined,
                  }}
                  onClick={() => setFeedbackFilter(filter)}
                >
                  {filter === "ALL" ? "All Feedback" : filter === "REVIEW" ? "⭐ Reviews" : filter === "COMPLAINT" ? "⚠️ Complaints" : "💡 Ideas / Features"}
                </button>
              ))}
            </div>

            {filteredFeedback.length === 0 ? (
              <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "2rem" }}>No feedback items match filter.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--border)", color: "var(--text-muted)", fontSize: "0.875rem" }}>
                      <th style={{ padding: "0.75rem" }}>User / Sender</th>
                      <th style={{ padding: "0.75rem" }}>Type</th>
                      <th style={{ padding: "0.75rem" }}>Rating</th>
                      <th style={{ padding: "0.75rem" }}>Subject & Message</th>
                      <th style={{ padding: "0.75rem" }}>Status</th>
                      <th style={{ padding: "0.75rem" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFeedback.map((f) => (
                      <tr key={f.id} style={{ borderBottom: "1px solid var(--border)", fontSize: "0.9rem" }}>
                        <td style={{ padding: "0.75rem" }}>
                          <div><strong>{f.username}</strong></div>
                          <small style={{ color: "var(--text-muted)" }}>{f.userEmail}</small>
                        </td>
                        <td style={{ padding: "0.75rem" }}>
                          <span
                            className="status-tag"
                            style={{
                              background:
                                f.type === "COMPLAINT"
                                  ? "var(--danger-soft)"
                                  : f.type === "REVIEW"
                                  ? "var(--primary-soft)"
                                  : "var(--success-soft)",
                              color:
                                f.type === "COMPLAINT"
                                  ? "var(--danger)"
                                  : f.type === "REVIEW"
                                  ? "var(--primary)"
                                  : "var(--success)",
                            }}
                          >
                            {f.type}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem", whiteSpace: "nowrap" }}>
                          {f.type === "REVIEW" ? "⭐ ".repeat(f.rating || 5) : "—"}
                        </td>
                        <td style={{ padding: "0.75rem", maxWidth: "340px" }}>
                          <strong style={{ display: "block", marginBottom: "0.2rem" }}>{f.subject}</strong>
                          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)", whiteSpace: "pre-wrap" }}>
                            {f.message}
                          </p>
                          <small style={{ color: "var(--text-muted)", fontSize: "0.75rem", display: "block", marginTop: "0.3rem" }}>
                            {formatDate(f.createdAt)}
                          </small>
                        </td>
                        <td style={{ padding: "0.75rem" }}>
                          <span
                            style={{
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: "999px",
                              background: f.status === "RESOLVED" ? "var(--success-soft)" : "var(--primary-soft)",
                              color: f.status === "RESOLVED" ? "var(--success)" : "var(--primary)",
                            }}
                          >
                            {f.status}
                          </span>
                        </td>
                        <td style={{ padding: "0.75rem" }}>
                          <button
                            type="button"
                            className="button button-secondary"
                            style={{ padding: "0.3rem 0.6rem", fontSize: "0.8rem" }}
                            onClick={() => void handleToggleResolved(f)}
                            disabled={updatingId === f.id}
                          >
                            {updatingId === f.id ? (
                              <Spinner size="small" />
                            ) : f.status === "RESOLVED" ? (
                              "Reopen"
                            ) : (
                              "Mark Resolved"
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
