"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileAudio, Mic, Plus, RefreshCw, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { NoteCard } from "@/src/components/note-card";
import { InlineAlert, Spinner } from "@/src/components/ui";
import { ApiClientError, api, getErrorMessage } from "@/src/lib/api";
import type { Note } from "@/src/types";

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
    <div className="dashboard-page">
      <header className="page-heading-row">
        <div><span className="page-kicker">My voice library</span><h1>{greeting}, {user?.username}</h1><p>Record something new or continue with a saved note.</p></div>
        <Link href="/notes/new" className="button button-primary"><Plus aria-hidden="true" /> New voice note</Link>
      </header>

      {error && <div className="error-with-action"><InlineAlert>{error}</InlineAlert><button type="button" className="button button-secondary" onClick={() => { setLoading(true); setError(""); void loadNotes(); }}><RefreshCw aria-hidden="true" /> Try again</button></div>}

      {!loading && notes.length > 0 && (
        <div className="dashboard-toolbar">
          <label className="search-field"><Search aria-hidden="true" /><span className="sr-only">Search notes</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search titles or transcripts…" /></label>
          <span className="notes-count">{filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}</span>
        </div>
      )}

      {loading ? (
        <div className="center-loader" role="status"><Spinner /><span>Loading your notes…</span></div>
      ) : notes.length === 0 && !error ? (
        <section className="empty-state"><span className="empty-icon"><Mic aria-hidden="true" /></span><h2>Your first note starts with your voice</h2><p>Record a thought or upload an audio file. VoxNote will turn it into text and save it here.</p><Link href="/notes/new" className="button button-primary button-large"><Mic aria-hidden="true" /> Create your first note</Link></section>
      ) : filteredNotes.length === 0 ? (
        <section className="empty-state compact"><span className="empty-icon"><FileAudio aria-hidden="true" /></span><h2>No notes match “{search}”</h2><p>Try a different title or phrase from the transcript.</p><button type="button" className="button button-secondary" onClick={() => setSearch("")}>Clear search</button></section>
      ) : (
        <section className="notes-grid" aria-label="Saved notes">{filteredNotes.map((note) => <NoteCard note={note} key={note.id} />)}</section>
      )}
    </div>
  );
}
