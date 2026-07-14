import Link from "next/link";
import { AudioLines, ChevronRight } from "lucide-react";
import { formatDate, transcriptPreview } from "@/src/lib/format";
import type { Note } from "@/src/types";

export function NoteCard({ note }: { note: Note }) {
  return (
    <Link href={`/notes/${note.id}`} className="note-card">
      <div className="note-card-heading">
        <span className="note-icon"><AudioLines aria-hidden="true" /></span>
        <ChevronRight className="note-chevron" aria-hidden="true" />
      </div>
      <h2>{note.title}</h2>
      <p>{transcriptPreview(note.content)}</p>
      <time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time>
    </Link>
  );
}
