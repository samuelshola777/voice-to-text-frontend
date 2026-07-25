import Link from "next/link";
import {
  ArrowRight,
  Captions,
  Check,
  FolderHeart,
  Mic,
  PencilLine,
  Play,
  Sparkles,
} from "lucide-react";
import { PublicHeader } from "@/src/components/public-header";
import { Waveform } from "@/src/components/waveform";

export default function HomePage() {
  return (
    <div className="public-page">
      <PublicHeader />
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles aria-hidden="true" /> Your voice, clearly written</span>
            <h1>Speak naturally.<br />Keep every idea.</h1>
            <p>Record meetings, thoughts, lectures and reminders. VoxNote turns your voice into clean, editable notes you can read anytime.</p>
            <div className="hero-actions">
              <Link href="/notes/new" className="button button-primary button-large"><Mic aria-hidden="true" /> Start recording free</Link>
              <Link href="/about" className="button button-secondary button-large"><Play aria-hidden="true" /> See how it works</Link>
            </div>
            <div className="trust-list">
              <span><Check aria-hidden="true" /> Simple to use</span>
              <span><Check aria-hidden="true" /> Editable transcripts</span>
              <span><Check aria-hidden="true" /> Private notes</span>
            </div>
          </div>

          <div className="hero-recorder" aria-label="Example of a voice recording being transcribed">
            <div className="recorder-demo-header">
              <div><strong>New voice note</strong><small>Recording in progress</small></div>
              <span className="status-pill"><span /> Live</span>
            </div>
            <div className="demo-mic"><Mic aria-hidden="true" /></div>
            <strong className="demo-time">02:18</strong>
            <Waveform active />
            <div className="demo-transcript">“The first thing we need to do is prepare the project plan and assign the tasks to everyone…”</div>
          </div>
        </section>

        <section className="feature-strip" aria-label="Main benefits">
          <article><Captions aria-hidden="true" /><div><h2>Groq Whisper AI</h2><p>Near-perfect transcription accuracy for microphone audio & uploaded files.</p></div></article>
          <article><PencilLine aria-hidden="true" /><div><h2>No Login Required</h2><p>Record, transcribe, translate & copy text freely as a guest.</p></div></article>
          <article><FolderHeart aria-hidden="true" /><div><h2>Saved Library</h2><p>Save notes to your personal dashboard and access them anywhere.</p></div></article>
        </section>

        {/* Overview of Everything on the Platform */}
        <section className="platform-overview-section" style={{ padding: "4rem 1.5rem", maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <span className="eyebrow"><Sparkles aria-hidden="true" /> All-In-One Platform</span>
            <h2 style={{ fontSize: "2.2rem", marginTop: "0.5rem" }}>Everything You Can Do on VoxNote</h2>
            <p style={{ color: "var(--text-muted)", maxWidth: "600px", margin: "0.5rem auto 0" }}>
              A complete voice intelligence platform designed for speed, accuracy, and effortless productivity.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
            }}
          >
            <article className="note-card" style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>🎙️</div>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>Live & File Transcription</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.925rem", margin: 0 }}>
                Record live microphone audio with real-time speech recognition or upload audio files for 99%+ Groq Whisper AI transcription.
              </p>
            </article>

            <article className="note-card" style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>📋</div>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>AI Action Items & Summaries</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.925rem", margin: 0 }}>
                Automatically extract meeting action items, to-do lists, and key decision summaries in seconds using Groq Llama 3 AI.
              </p>
            </article>

            <article className="note-card" style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>🌐</div>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>30+ Language Translation</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.925rem", margin: 0 }}>
                Translate transcripts into Spanish, French, German, Yoruba, Swahili, Portuguese, Japanese, and 30+ languages in 1 click.
              </p>
            </article>

            <article className="note-card" style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>📝</div>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>Smart Templates</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.925rem", margin: 0 }}>
                Format raw speech into clean Meeting Minutes, Daily Standups, Idea Briefs, or Personal Journals automatically.
              </p>
            </article>

            <article className="note-card" style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>💾</div>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>Auto-Saved Guest Drafts</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.925rem", margin: 0 }}>
                Never lose a thought. Guest recordings auto-save locally so you can close your browser and come back anytime.
              </p>
            </article>

            <article className="note-card" style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>🚀</div>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>1-Click Export & Share</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.925rem", margin: 0 }}>
                Export notes as Markdown (.md), Plain Text (.txt), formatted Slack/Teams messages, or instant clipboard text.
              </p>
            </article>

            <article className="note-card" style={{ padding: "1.5rem" }}>
              <div style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>🤖</div>
              <h3 style={{ fontSize: "1.15rem", marginBottom: "0.4rem" }}>"Ask Your Notes" AI Chat</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.925rem", margin: 0 }}>
                Ask natural questions directly to your note assistant (*"What budget limit was mentioned?"*) and get instant answers.
              </p>
            </article>
          </div>
        </section>

        <section className="home-cta">
          <div><span className="eyebrow">Ready when you are</span><h2>Stop losing important thoughts.</h2><p>Start recording or uploading audio immediately.</p></div>
          <Link href="/notes/new" className="button button-primary button-large">Try recording now <ArrowRight aria-hidden="true" /></Link>
        </section>
      </main>
      <footer className="public-footer"><span>© 2026 VoxNote</span><Link href="/about">How it works</Link></footer>
    </div>
  );
}
