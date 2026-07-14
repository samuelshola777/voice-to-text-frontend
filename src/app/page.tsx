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
              <Link href="/register" className="button button-primary button-large"><Mic aria-hidden="true" /> Start recording free</Link>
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
          <article><Captions aria-hidden="true" /><div><h2>Accurate transcription</h2><p>Turn clear recordings into readable text.</p></div></article>
          <article><PencilLine aria-hidden="true" /><div><h2>Edit anything</h2><p>Correct, rename and improve every note.</p></div></article>
          <article><FolderHeart aria-hidden="true" /><div><h2>Everything in one place</h2><p>Find your saved notes whenever you need them.</p></div></article>
        </section>

        <section className="home-cta">
          <div><span className="eyebrow">Ready when you are</span><h2>Stop losing important thoughts.</h2><p>Save your first voice note in a few simple steps.</p></div>
          <Link href="/register" className="button button-primary button-large">Create an account <ArrowRight aria-hidden="true" /></Link>
        </section>
      </main>
      <footer className="public-footer"><span>© 2026 VoxNote</span><Link href="/about">How it works</Link></footer>
    </div>
  );
}
