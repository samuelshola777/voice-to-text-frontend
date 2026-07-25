"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Copy, Save, Share2, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { InlineAlert, Modal, Spinner } from "@/src/components/ui";
import { AiInsightsDrawer } from "@/src/components/ai-insights-drawer";
import { ExportShareModal } from "@/src/components/export-share-modal";
import { ApiClientError, api, getErrorMessage } from "@/src/lib/api";
import { formatDate } from "@/src/lib/format";
import type { Note } from "@/src/types";

import { TextToSpeech } from "@/src/components/text-to-speech";
import { ProtectedRoute } from "@/src/components/protected-route";

export default function NoteDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { token, logout } = useAuth();
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadNote = useCallback(async () => {
    if (!token || !params.id) return;
    try {
      const response = await api.getNote(token, params.id);
      setNote(response);
      setTitle(response.title);
      setContent(response.content);
    } catch (requestError) {
      if (requestError instanceof ApiClientError && requestError.status === 401) {
        logout();
        router.replace(`/login?next=${encodeURIComponent(`/notes/${params.id}`)}`);
        return;
      }
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [token, params.id, logout, router]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadNote(), 0);
    return () => window.clearTimeout(timer);
  }, [loadNote]);

  async function saveChanges() {
    if (!token || !note) return;
    if (!title.trim() || !content.trim()) {
      setError("The title and transcript cannot be empty.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const updated = await api.updateNote(token, note.id, { title: title.trim(), content: content.trim() });
      setNote(updated);
      setTitle(updated.title);
      setContent(updated.content);
      setSuccess("Changes saved");
      window.setTimeout(() => setSuccess(""), 2500);
    } catch (requestError) {
      if (requestError instanceof ApiClientError && requestError.status === 401) {
        logout();
        router.replace(`/login?next=${encodeURIComponent(`/notes/${note.id}`)}`);
        return;
      }
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function deleteNote() {
    if (!token || !note) return;
    setDeleting(true);
    setError("");
    try {
      await api.deleteNote(token, note.id);
      router.replace("/notes");
    } catch (requestError) {
      if (requestError instanceof ApiClientError && requestError.status === 401) {
        logout();
        router.replace(`/login?next=${encodeURIComponent(`/notes/${note.id}`)}`);
        return;
      }
      setDeleteOpen(false);
      setError(getErrorMessage(requestError));
      setDeleting(false);
    }
  }

  async function copyTranscript() {
    try {
      await navigator.clipboard.writeText(content);
      setSuccess("Transcript copied");
      window.setTimeout(() => setSuccess(""), 2500);
    } catch {
      setError("The transcript could not be copied. Select the text and copy it manually.");
    }
  }

  if (loading) return <div className="center-loader tall" role="status"><Spinner /><span>Opening your note…</span></div>;

  if (!note) {
    return <div className="empty-state"><h1>Note unavailable</h1><p>{error || "This note could not be found."}</p><div className="empty-actions"><button type="button" className="button button-secondary" onClick={() => { setLoading(true); setError(""); void loadNote(); }}>Try again</button><Link href="/notes" className="button button-primary">Back to notes</Link></div></div>;
  }

  const changed = title.trim() !== note.title || content.trim() !== note.content;

  return (
    <ProtectedRoute>
      <div className="note-detail-page">
        <Link href="/notes" className="back-link"><ArrowLeft aria-hidden="true" /> All notes</Link>
        <header className="note-detail-header">
          <div><span className="status-tag"><Check aria-hidden="true" /> Transcribed</span><input className="note-title-input" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} aria-label="Note title" /><p>Created {formatDate(note.createdAt)}</p></div>
          {success && <span className="success-message"><Check aria-hidden="true" /> {success}</span>}
        </header>
        {error && <InlineAlert>{error}</InlineAlert>}

        <section className="note-audio-section"><div><strong>Original recording</strong><small>{note.originalFilename}</small></div><audio src={note.audioUrl} controls preload="metadata">Your browser does not support audio playback.</audio></section>

        <section className="transcript-section">
          <div className="section-heading">
            <div><h2>Transcript</h2><p>Edit the generated text or use AI tools to format and translate.</p></div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <TextToSpeech text={content} buttonSize="small" />
              <button type="button" className="button button-primary" onClick={() => setAiDrawerOpen(true)}><Sparkles aria-hidden="true" /> AI Tools</button>
              <button type="button" className="button button-secondary" onClick={() => setExportModalOpen(true)}><Share2 aria-hidden="true" /> Share & Export</button>
              <button type="button" className="button button-secondary" onClick={() => void copyTranscript()}><Copy aria-hidden="true" /> Copy text</button>
            </div>
          </div>
          <textarea className="transcript-editor" value={content} onChange={(event) => setContent(event.target.value)} aria-label="Note transcript" />
        </section>

        <div className="note-detail-actions"><button type="button" className="button button-danger-ghost" onClick={() => setDeleteOpen(true)}><Trash2 aria-hidden="true" /> Delete note</button><button type="button" className="button button-primary" disabled={!changed || saving} onClick={() => void saveChanges()}>{saving ? <Spinner size="small" /> : <Save aria-hidden="true" />}{saving ? "Saving…" : "Save changes"}</button></div>

        <Modal open={deleteOpen} title="Delete this note?" onClose={() => !deleting && setDeleteOpen(false)} actions={<><button type="button" className="button button-secondary" disabled={deleting} onClick={() => setDeleteOpen(false)}>Cancel</button><button type="button" className="button button-danger" disabled={deleting} onClick={() => void deleteNote()}>{deleting && <Spinner size="small" />}{deleting ? "Deleting…" : "Delete permanently"}</button></>}><p>This removes both the transcript and original audio. This action cannot be undone.</p></Modal>

        <AiInsightsDrawer open={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} transcript={content} onApplyTranscript={(newText) => setContent(newText)} />
        <ExportShareModal open={exportModalOpen} onClose={() => setExportModalOpen(false)} title={title} transcript={content} />
      </div>
    </ProtectedRoute>
  );
}
