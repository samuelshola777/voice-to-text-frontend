"use client";

import { useState } from "react";
import { Check, Copy, Download, FileCode, FileText, Link as LinkIcon, Share2 } from "lucide-react";
import { Modal } from "@/src/components/ui";

interface ExportShareModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  transcript: string;
}

export function ExportShareModal({
  open,
  onClose,
  title,
  transcript,
}: ExportShareModalProps) {
  const [copiedSlack, setCopiedSlack] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  function downloadFile(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function handleDownloadTxt() {
    const filename = `${(title || "voice-note").toLowerCase().replace(/[^a-z0-9]/g, "-")}.txt`;
    const textContent = `Title: ${title || "Untitled Note"}\nDate: ${new Date().toLocaleDateString()}\n\nTRANSCRIPT:\n${transcript}`;
    downloadFile(filename, textContent, "text/plain");
  }

  function handleDownloadMarkdown() {
    const filename = `${(title || "voice-note").toLowerCase().replace(/[^a-z0-9]/g, "-")}.md`;
    const mdContent = `# ${title || "Untitled Note"}\n\n*Created on ${new Date().toLocaleDateString()}*\n\n## Transcript\n\n${transcript}`;
    downloadFile(filename, mdContent, "text/markdown");
  }

  async function handleCopySlackFormat() {
    const formatted = `*📌 ${title || "Voice Note"}*\n_Transcribed with VoxNote_\n\n*Transcript:*\n>${transcript.replace(/\n/g, "\n> ")}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedSlack(true);
      window.setTimeout(() => setCopiedSlack(false), 2000);
    } catch {
      // ignore
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <Modal
      open={open}
      title="🚀 Share & Export Note"
      onClose={onClose}
      actions={
        <button type="button" className="button button-secondary" onClick={onClose}>
          Close
        </button>
      }
    >
      <div style={{ display: "grid", gap: "1rem" }}>
        <div>
          <strong style={{ display: "block", marginBottom: "0.5rem" }}>Export Formats</strong>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="button button-secondary"
              onClick={handleDownloadMarkdown}
              style={{ flex: 1 }}
            >
              <FileCode aria-hidden="true" /> Markdown (.md)
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={handleDownloadTxt}
              style={{ flex: 1 }}
            >
              <FileText aria-hidden="true" /> Plain Text (.txt)
            </button>
          </div>
        </div>

        <div>
          <strong style={{ display: "block", marginBottom: "0.5rem" }}>Sharing Options</strong>
          <div style={{ display: "grid", gap: "0.5rem" }}>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => void handleCopySlackFormat()}
              style={{ width: "100%", justifyContent: "flex-start" }}
            >
              {copiedSlack ? <Check aria-hidden="true" /> : <Share2 aria-hidden="true" />}
              {copiedSlack ? "Copied for Slack / Teams!" : "Copy formatted for Slack / Teams"}
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => void handleCopyLink()}
              style={{ width: "100%", justifyContent: "flex-start" }}
            >
              {copiedLink ? <Check aria-hidden="true" /> : <LinkIcon aria-hidden="true" />}
              {copiedLink ? "Link Copied!" : "Copy page link"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
