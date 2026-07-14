import type { Metadata } from "next";
import Link from "next/link";
import { CircleHelp, LockKeyhole, Mic, PencilLine, Sparkles, Upload } from "lucide-react";
import { PublicHeader } from "@/src/components/public-header";

export const metadata: Metadata = { title: "How it works" };

const steps = [
  { icon: LockKeyhole, title: "Create your account", text: "Register with your username, email and password." },
  { icon: Mic, title: "Record or upload", text: "Speak in the app or choose an existing audio recording." },
  { icon: Sparkles, title: "Let VoxNote write", text: "Your voice is converted into clear, readable text." },
  { icon: PencilLine, title: "Keep and improve it", text: "Read, edit, rename, replay or delete your saved note." },
];

export default function AboutPage() {
  return (
    <div className="public-page">
      <PublicHeader />
      <main>
        <section className="about-hero">
          <span className="eyebrow"><CircleHelp aria-hidden="true" /> Simple from start to finish</span>
          <h1>How VoxNote works</h1>
          <p>You do not need to type long notes. Speak, let the app write, then keep the result for whenever you need it.</p>
        </section>
        <section className="steps-grid">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <article className="step-card" key={title}><span className="step-number">{index + 1}</span><Icon aria-hidden="true" /><h2>{title}</h2><p>{text}</p></article>
          ))}
        </section>
        <section className="about-info-grid">
          <article className="info-card"><Upload aria-hidden="true" /><h2>Tips for better transcripts</h2><ul><li>Record somewhere quiet when possible.</li><li>Keep the microphone close and speak clearly.</li><li>Use a short, meaningful title for each note.</li><li>Review the transcript before relying on it.</li></ul></article>
          <article className="info-card info-card-accent"><LockKeyhole aria-hidden="true" /><h2>Your notes, under your control</h2><p>Only your account can access your saved notes. Edit the generated text, replay the recording or permanently delete a note whenever you choose.</p><Link href="/register" className="button button-primary">Create your first note</Link></article>
        </section>
      </main>
      <footer className="public-footer"><span>© 2026 VoxNote</span><Link href="/">Home</Link></footer>
    </div>
  );
}
