"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileAudio, Mic, PencilLine, Plus, RefreshCw, Search, Sparkles, Upload } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { NoteCard } from "@/src/components/note-card";
import { InlineAlert, Spinner } from "@/src/components/ui";
import { ApiClientError, api, getErrorMessage } from "@/src/lib/api";
import type { Note } from "@/src/types";
import { ProtectedRoute } from "@/src/components/protected-route";

export default function NotesDashboardPage() {
  const { token, user, logout } = useAuth();
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotes = useCallback(async () => {
    if (!token) return;
    try {
      const response = await api.listNotes(token);
      setNotes(response.content);
    } catch (requestError) {
      if (requestError instanceof ApiClientError && requestError.status === 401) {
        logout();
        router.replace("/login");
        return;
      }
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [token, logout, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadNotes(), 0);
    return () => window.clearTimeout(timer);
  }, [loadNotes]);

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return notes;
    return notes.filter((note) =>
      `${note.title} ${note.content}`.toLowerCase().includes(query),
    );
  }, [notes, search]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <ProtectedRoute>
      <div className="dashboard-page" style={{ paddingBottom: "3rem" }}>
        <header
          className="dashboard-hero-banner"
          style={{
            background: "linear-gradient(135deg, var(--surface-soft) 0%, var(--surface) 100%)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            padding: "2rem",
            marginBottom: "2rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1.5rem",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
              <span className="page-kicker" style={{ margin: 0 }}>My Voice Library</span>
              <span className="status-tag" style={{ background: "var(--primary-soft)", color: "var(--primary)", fontWeight: 700, fontSize: "0.75rem", padding: "2px 8px" }}>
                PRO ENGINE
              </span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)", margin: "0.2rem 0 0.5rem", fontWeight: 800 }}>
              {greeting}, {user?.username}
            </h1>
            <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "0.975rem", maxWidth: "560px" }}>
              Capture thoughts with your voice, upload audio recordings, or write notes directly. AI handles transcription, summaries, and translation.
            </p>
          </div>
          <Link href="/notes/new" className="button button-primary button-large" style={{ fontWeight: 700 }}>
            <Plus aria-hidden="true" size={20} /> Create New Note
          </Link>
        </header>

        {error && (
          <div className="error-with-action">
            <InlineAlert>{error}</InlineAlert>
            <button type="button" className="button button-secondary" onClick={() => { setLoading(true); setError(""); void loadNotes(); }}>
              <RefreshCw aria-hidden="true" /> Try again
            </button>
          </div>
        )}

        {/* Platform Quick Action Cards */}
        <section style={{ marginBottom: "2.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1rem" }}>
            <div>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 750, margin: 0 }}>⚡ Quick Actions</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.875rem", margin: "0.2rem 0 0" }}>
                Select how you would like to create or transform your content:
              </p>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "1.25rem",
            }}
          >
            <Link
              href="/notes/new"
              className="note-card"
              style={{
                minHeight: "150px",
                padding: "1.4rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <span className="note-icon"><Mic size={20} /></span>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "var(--primary-soft)", color: "var(--primary)" }}>LIVE MIC</span>
                </div>
                <strong style={{ fontSize: "1.05rem", display: "block", color: "var(--text)", marginBottom: "0.3rem" }}>Record Voice</strong>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.4 }}>
                  Speak naturally into your mic with real-time live browser transcription.
                </p>
              </div>
            </Link>

            <Link
              href="/notes/new"
              className="note-card"
              style={{
                minHeight: "150px",
                padding: "1.4rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <span className="note-icon" style={{ background: "var(--success-soft)", color: "var(--success)" }}><Upload size={20} /></span>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "var(--success-soft)", color: "var(--success)" }}>GROQ WHISPER</span>
                </div>
                <strong style={{ fontSize: "1.05rem", display: "block", color: "var(--text)", marginBottom: "0.3rem" }}>Upload Audio File</strong>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.4 }}>
                  Upload MP3, WAV or M4A for 99%+ Groq Whisper AI transcription.
                </p>
              </div>
            </Link>

            <Link
              href="/notes/new"
              className="note-card"
              style={{
                minHeight: "150px",
                padding: "1.4rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <span className="note-icon" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}><PencilLine size={20} /></span>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "var(--danger-soft)", color: "var(--danger)" }}>DIRECT NOTE</span>
                </div>
                <strong style={{ fontSize: "1.05rem", display: "block", color: "var(--text)", marginBottom: "0.3rem" }}>Type Text Note</strong>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.4 }}>
                  Write or paste text directly without needing audio files.
                </p>
              </div>
            </Link>

            <Link
              href="/notes/new"
              className="note-card"
              style={{
                minHeight: "150px",
                padding: "1.4rem",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <span className="note-icon" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}><Sparkles size={20} /></span>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: "var(--primary-soft)", color: "var(--primary)" }}>AI ENGINE</span>
                </div>
                <strong style={{ fontSize: "1.05rem", display: "block", color: "var(--text)", marginBottom: "0.3rem" }}>AI Tools & Q&A</strong>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.4 }}>
                  Extract to-dos, translate 30+ languages, smart templates & Ask AI.
                </p>
              </div>
            </Link>
          </div>
        </section>

        {!loading && notes.length > 0 && (
          <div className="dashboard-toolbar">
            <label className="search-field"><Search aria-hidden="true" /><span className="sr-only">Search notes</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search titles or transcripts…" /></label>
            <span className="notes-count">{filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}</span>
          </div>
        )}

        {loading ? (
          <div className="center-loader" role="status"><Spinner /><span>Loading your notes…</span></div>
        ) : notes.length === 0 && !error ? (
          <section className="empty-state">
            <span className="empty-icon"><Mic aria-hidden="true" /></span>
            <h2>Your saved notes & recordings will appear here</h2>
            <p style={{ maxWidth: 540, margin: "0.5rem auto 1.5rem" }}>
              Whenever you save a voice recording, an uploaded audio file, or a typed text note, VoxNote stores it securely in your account so you can search, play back, read aloud, or summarize it anytime.
            </p>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
              <Link href="/notes/new" className="button button-primary button-large"><Mic aria-hidden="true" /> Record Voice Note</Link>
              <Link href="/notes/new" className="button button-secondary button-large"><PencilLine aria-hidden="true" /> Type Text Note</Link>
            </div>
          </section>
        ) : filteredNotes.length === 0 ? (
          <section className="empty-state compact"><span className="empty-icon"><FileAudio aria-hidden="true" /></span><h2>No notes match “{search}”</h2><p>Try a different title or phrase from the transcript.</p><button type="button" className="button button-secondary" onClick={() => setSearch("")}>Clear search</button></section>
        ) : (
          <section className="notes-grid" aria-label="Saved notes">{filteredNotes.map((note) => <NoteCard note={note} key={note.id} />)}</section>
        )}
      </div>
    </ProtectedRoute>
  );
}
