"use client";

import { useState } from "react";
import {
  Bot,
  Check,
  Copy,
  FileText,
  Globe,
  HelpCircle,
  ListTodo,
  Music,
  Search,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Modal, Spinner, InlineAlert } from "@/src/components/ui";
import { api, getErrorMessage } from "@/src/lib/api";

const LANGUAGES = [
  // 🇳🇬 Nigerian Languages
  "Yoruba (Nigeria)",
  "Hausa (Nigeria)",
  "Igbo (Nigeria)",
  "Nigerian Pidgin",
  "Efik (Nigeria)",
  "Ibibio (Nigeria)",
  "Kanuri (Nigeria)",
  "Tiv (Nigeria)",
  "Nupe (Nigeria)",
  "Edo / Bini (Nigeria)",
  "Urhobo (Nigeria)",
  "Igala (Nigeria)",

  // 🌍 African Languages
  "Swahili",
  "Amharic (Ethiopia)",
  "Zulu (South Africa)",
  "Xhosa (South Africa)",
  "Afrikaans",
  "Somali",
  "Oromo",
  "Shona (Zimbabwe)",
  "Luganda (Uganda)",
  "Wolof (Senegal)",
  "Twi / Akan (Ghana)",
  "Lingala (Congo)",
  "Kinyarwanda (Rwanda)",
  "Kirundi (Burundi)",
  "Bambara (Mali)",
  "Sesotho (Lesotho)",

  // 🌐 Global Major Languages
  "English",
  "Spanish",
  "French",
  "German",
  "Portuguese (Brazilian)",
  "Portuguese (European)",
  "Italian",
  "Dutch",
  "Russian",
  "Polish",
  "Turkish",
  "Arabic",
  "Hebrew",
  "Persian (Farsi)",
  "Hindi (India)",
  "Bengali (Bangladesh/India)",
  "Punjabi",
  "Urdu (Pakistan)",
  "Gujarati",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Marathi",
  "Chinese (Mandarin)",
  "Chinese (Cantonese)",
  "Japanese",
  "Korean",
  "Vietnamese",
  "Thai",
  "Indonesian",
  "Malay",
  "Filipino (Tagalog)",
  "Greek",
  "Swedish",
  "Norwegian",
  "Danish",
  "Finnish",
  "Czech",
  "Hungarian",
  "Romanian",
  "Ukrainian",
];

const TEMPLATES = [
  { id: "MEETING", name: "Meeting Minutes", desc: "Agenda, Discussion, Decisions & Action Items" },
  { id: "STANDUP", name: "Daily Standup", desc: "Yesterday, Today & Blockers" },
  { id: "IDEA", name: "Idea / Project Brief", desc: "Concept, Target Audience & Next Steps" },
  { id: "JOURNAL", name: "Personal Journal", desc: "Highlights, Reflections & Lessons" },
];

interface AiInsightsDrawerProps {
  open: boolean;
  onClose: () => void;
  transcript: string;
  onApplyTranscript?: (newText: string) => void;
}

export function AiInsightsDrawer({
  open,
  onClose,
  transcript,
  onApplyTranscript,
}: AiInsightsDrawerProps) {
  const [activeTab, setActiveTab] = useState<"summary" | "translate" | "template" | "ask" | "music">("summary");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Results
  const [summaryResult, setSummaryResult] = useState("");
  const [selectedLang, setSelectedLang] = useState("Yoruba (Nigeria)");
  const [langSearch, setLangSearch] = useState("");
  const [translateResult, setTranslateResult] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("MEETING");
  const [templateResult, setTemplateResult] = useState("");
  const [question, setQuestion] = useState("");
  const [askResult, setAskResult] = useState("");
  const [musicResult, setMusicResult] = useState("");

  const filteredLanguages = LANGUAGES.filter((lang) =>
    lang.toLowerCase().includes(langSearch.trim().toLowerCase())
  );

  async function handleSummarize() {
    if (!transcript.trim()) return;
    setLoading(true);
    setError("");
    try {
      const resp = await api.aiSummarize(transcript);
      setSummaryResult(resp.result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleTranslate() {
    if (!transcript.trim()) return;
    setLoading(true);
    setError("");
    try {
      const resp = await api.aiTranslate(transcript, selectedLang);
      setTranslateResult(resp.result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleFormatTemplate() {
    if (!transcript.trim()) return;
    setLoading(true);
    setError("");
    try {
      const resp = await api.aiFormatTemplate(transcript, selectedTemplate);
      setTemplateResult(resp.result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleAskQuestion() {
    if (!transcript.trim() || !question.trim()) return;
    setLoading(true);
    setError("");
    try {
      const resp = await api.aiAsk(transcript, question.trim());
      setAskResult(resp.result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyzeMusic() {
    if (!transcript.trim()) return;
    setLoading(true);
    setError("");
    try {
      const resp = await api.aiAnalyzeMusic(transcript);
      setMusicResult(resp.result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Failed to copy automatically.");
    }
  }

  return (
    <Modal
      open={open}
      title="✨ AI Assistant & Tools"
      onClose={onClose}
      actions={
        <button type="button" className="button button-secondary" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className="ai-drawer-container">
        <div className="mode-tabs" role="tablist" style={{ marginBottom: "1.25rem" }}>
          <button
            type="button"
            className={activeTab === "summary" ? "active" : ""}
            onClick={() => { setActiveTab("summary"); if (!summaryResult && transcript) void handleSummarize(); }}
          >
            <ListTodo aria-hidden="true" /> Summary & Tasks
          </button>
          <button
            type="button"
            className={activeTab === "translate" ? "active" : ""}
            onClick={() => setActiveTab("translate")}
          >
            <Globe aria-hidden="true" /> Translate
          </button>
          <button
            type="button"
            className={activeTab === "template" ? "active" : ""}
            onClick={() => setActiveTab("template")}
          >
            <FileText aria-hidden="true" /> Templates
          </button>
          <button
            type="button"
            className={activeTab === "ask" ? "active" : ""}
            onClick={() => setActiveTab("ask")}
          >
            <HelpCircle aria-hidden="true" /> Ask AI
          </button>
          <button
            type="button"
            className={activeTab === "music" ? "active" : ""}
            onClick={() => { setActiveTab("music"); if (!musicResult && transcript) void handleAnalyzeMusic(); }}
          >
            <Music aria-hidden="true" /> Music & Notes
          </button>
        </div>

        {error && <InlineAlert>{error}</InlineAlert>}

        {activeTab === "summary" && (
          <div>
            {!summaryResult && !loading && (
              <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
                <p>Extract summary, key decisions, and actionable to-do lists from this note.</p>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => void handleSummarize()}
                  disabled={!transcript.trim()}
                >
                  <Sparkles aria-hidden="true" /> Generate AI Summary
                </button>
              </div>
            )}
            {loading && (
              <div className="center-loader" style={{ padding: "2rem" }}>
                <Spinner />
                <span>Analyzing transcript with Groq AI…</span>
              </div>
            )}
            {summaryResult && (
              <div className="ai-result-box">
                <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{summaryResult}</div>
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => void copyToClipboard(summaryResult)}
                  >
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copied ? "Copied" : "Copy Summary"}
                  </button>
                  {onApplyTranscript && (
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => { onApplyTranscript(summaryResult); onClose(); }}
                    >
                      <Wand2 aria-hidden="true" /> Apply to Note
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "translate" && (
          <div>
            <div style={{ marginBottom: "1rem" }}>
              <label className="field-label" style={{ marginBottom: "0.4rem" }}>
                Search & Select Target Language ({LANGUAGES.length}+ available)
              </label>

              <div style={{ position: "relative", marginBottom: "0.5rem" }}>
                <input
                  type="text"
                  className="input"
                  placeholder="🔍 Type to search (e.g. Hausa, Igbo, Yoruba, Pidgin, French, Swahili)..."
                  value={langSearch}
                  onChange={(e) => setLangSearch(e.target.value)}
                  style={{ paddingLeft: "2.2rem" }}
                />
                <Search size={16} style={{ position: "absolute", left: "0.8rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
              </div>

              <select
                className="input"
                size={filteredLanguages.length > 1 ? Math.min(6, filteredLanguages.length) : 2}
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                style={{ cursor: "pointer", height: "auto" }}
              >
                {filteredLanguages.map((lang) => (
                  <option key={lang} value={lang} style={{ padding: "6px 10px" }}>
                    {lang}
                  </option>
                ))}
                {filteredLanguages.length === 0 && (
                  <option disabled style={{ padding: "6px 10px" }}>No language found matching "{langSearch}"</option>
                )}
              </select>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }}>
                <small style={{ color: "var(--text-muted)" }}>
                  Selected: <strong style={{ color: "var(--primary)" }}>{selectedLang}</strong>
                </small>

                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => void handleTranslate()}
                  disabled={loading || !transcript.trim()}
                >
                  {loading ? <Spinner size="small" /> : <Globe aria-hidden="true" />} Translate to {selectedLang.split(" ")[0]}
                </button>
              </div>
            </div>
            {translateResult && (
              <div className="ai-result-box">
                <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{translateResult}</div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1rem" }}>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => void copyToClipboard(translateResult)}
                  >
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} Copy
                  </button>
                  {onApplyTranscript && (
                    <>
                      <button
                        type="button"
                        className="button button-primary"
                        onClick={() => {
                          const combined = `${transcript}\n\n--- 🌐 ${selectedLang} Translation ---\n${translateResult}`;
                          onApplyTranscript(combined);
                          onClose();
                        }}
                      >
                        <Globe aria-hidden="true" /> Save Both (Append Translation)
                      </button>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => { onApplyTranscript(translateResult); onClose(); }}
                      >
                        Replace Transcript
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "template" && (
          <div>
            <div style={{ display: "grid", gap: "0.75rem", marginBottom: "1rem" }}>
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`card-select ${selectedTemplate === t.id ? "selected" : ""}`}
                  style={{
                    padding: "0.75rem 1rem",
                    border: selectedTemplate === t.id ? "2px solid var(--primary, #3b82f6)" : "1px solid var(--border, #e5e7eb)",
                    borderRadius: "0.5rem",
                    textAlign: "left",
                    background: "var(--bg-card, #fff)",
                    cursor: "pointer",
                  }}
                  onClick={() => setSelectedTemplate(t.id)}
                >
                  <strong>{t.name}</strong>
                  <small style={{ display: "block", color: "var(--muted, #6b7280)" }}>{t.desc}</small>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="button button-primary"
              onClick={() => void handleFormatTemplate()}
              disabled={loading || !transcript.trim()}
              style={{ width: "100%" }}
            >
              {loading ? <Spinner size="small" /> : <Sparkles aria-hidden="true" />} Format as {TEMPLATES.find(t => t.id === selectedTemplate)?.name}
            </button>
            {templateResult && (
              <div className="ai-result-box" style={{ marginTop: "1rem" }}>
                <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{templateResult}</div>
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => void copyToClipboard(templateResult)}
                  >
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} Copy Formatted Note
                  </button>
                  {onApplyTranscript && (
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => { onApplyTranscript(templateResult); onClose(); }}
                    >
                      Apply Template
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "ask" && (
          <div>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
              <input
                className="input"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask anything about this note (e.g., What deadline was set?)"
                onKeyDown={(e) => { if (e.key === "Enter") void handleAskQuestion(); }}
              />
              <button
                type="button"
                className="button button-primary"
                onClick={() => void handleAskQuestion()}
                disabled={loading || !question.trim() || !transcript.trim()}
              >
                {loading ? <Spinner size="small" /> : <Bot aria-hidden="true" />} Ask
              </button>
            </div>
            {askResult && (
              <div className="ai-result-box">
                <strong>Answer:</strong>
                <div style={{ whiteSpace: "pre-wrap", marginTop: "0.5rem", lineHeight: 1.6 }}>{askResult}</div>
              </div>
            )}
          </div>
        )}

        {activeTab === "music" && (
          <div>
            {!musicResult && !loading && (
              <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
                <Music size={40} style={{ color: "var(--primary)", marginBottom: "0.5rem" }} />
                <h4 style={{ margin: "0 0 0.4rem" }}>Analyze Music, Instruments & Musical Notes</h4>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", margin: "0 0 1rem" }}>
                  Detect if this audio is a song or speech, identify playing instruments (guitar, piano, drums, vocals), and extract musical keys, notes & chords.
                </p>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => void handleAnalyzeMusic()}
                  disabled={!transcript.trim()}
                >
                  <Sparkles aria-hidden="true" /> Analyze Audio & Music Notes
                </button>
              </div>
            )}
            {loading && (
              <div className="center-loader" style={{ padding: "2rem" }}>
                <Spinner />
                <span>Detecting instruments, musical keys & acoustic notes with Groq AI…</span>
              </div>
            )}
            {musicResult && (
              <div className="ai-result-box">
                <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{musicResult}</div>
                <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => void copyToClipboard(musicResult)}
                  >
                    {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                    {copied ? "Copied" : "Copy Music Card"}
                  </button>
                  {onApplyTranscript && (
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => {
                        onApplyTranscript(`${transcript}\n\n--- 🎵 Music & Instrument Analysis ---\n${musicResult}`);
                        onClose();
                      }}
                    >
                      <Music aria-hidden="true" /> Append Music Card to Note
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
