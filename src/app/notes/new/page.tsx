"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  FileAudio,
  Globe,
  History,
  LogIn,
  Mic,
  Pause,
  PencilLine,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { InlineAlert, Modal, Spinner } from "@/src/components/ui";
import { AiInsightsDrawer } from "@/src/components/ai-insights-drawer";
import { ExportShareModal } from "@/src/components/export-share-modal";
import { TextToSpeech } from "@/src/components/text-to-speech";
import {
  deleteGuestDraft,
  getGuestDrafts,
  saveGuestDraft,
  type GuestDraft,
} from "@/src/lib/draft-storage";
import { Waveform } from "@/src/components/waveform";
import { ApiClientError, api, getErrorMessage } from "@/src/lib/api";
import { formatTimer } from "@/src/lib/format";
import {
  VoiceNoteSaveError,
  accumulateRecognitionResults,
  cleanupCaptureResources,
  extensionForMimeType,
  getSpeechRecognitionConstructor,
  selectSupportedMimeType,
  shouldRestartRecognition,
  speechRecognitionErrorMessage,
  uploadAndCreateVoiceNote,
  type BrowserSpeechRecognition,
  type BrowserSpeechRecognitionEvent,
  type SaveStage,
} from "@/src/lib/live-speech";
import type { FileUploadResponse } from "@/src/types";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_TRANSCRIPT_LENGTH = 200_000;
const ALLOWED_EXTENSIONS = [
  "flac",
  "mp3",
  "mp4",
  "mpeg",
  "mpga",
  "m4a",
  "ogg",
  "wav",
  "webm",
];
const RECOGNITION_LANGUAGES = [
  { value: "en-US", label: "English (United States)" },
  { value: "en-GB", label: "English (United Kingdom)" },
  { value: "en-NG", label: "English (Nigeria)" },
  { value: "fr-FR", label: "French" },
  { value: "es-ES", label: "Spanish" },
  { value: "de-DE", label: "German" },
];

type RecordingState =
  | "idle"
  | "recording"
  | "paused"
  | "stopping"
  | "ready";

function recordingStatusLabel(state: RecordingState): string {
  switch (state) {
    case "recording":
      return "Recording";
    case "paused":
      return "Paused";
    case "stopping":
      return "Finishing audio";
    case "ready":
      return "Audio ready";
    default:
      return "Not recording";
  }
}

export default function NewNotePage() {
  const { token, logout } = useAuth();
  const router = useRouter();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioUrlRef = useRef("");
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const recognitionRunningRef = useRef(false);
  const keepRecognitionAliveRef = useRef(false);
  const recognitionDisabledRef = useRef(false);
  const recognitionSessionRef = useRef(0);
  const recognitionRestartTimerRef = useRef<number | null>(null);
  const processedFinalKeysRef = useRef<Set<string>>(new Set());
  const finalTranscriptRef = useRef("");
  const saveInFlightRef = useRef(false);

  const [mode, setMode] = useState<"record" | "upload" | "type">("record");
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState(
    process.env.NEXT_PUBLIC_SPEECH_RECOGNITION_LANG ?? "en-US",
  );
  const [speechSupported, setSpeechSupported] = useState<boolean | null>(null);
  const [recognizing, setRecognizing] = useState(false);
  const [recognitionMessage, setRecognitionMessage] = useState("");
  const [recordingState, setRecordingState] =
    useState<RecordingState>("idle");
  const [seconds, setSeconds] = useState(0);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [uploadedFile, setUploadedFile] =
    useState<FileUploadResponse | null>(null);
  const [error, setError] = useState("");
  const [saveStage, setSaveStage] = useState<SaveStage | "idle">("idle");
  const [copySuccess, setCopySuccess] = useState(false);
  const [guestPromptOpen, setGuestPromptOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [guestDrafts, setGuestDrafts] = useState<GuestDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);

  useEffect(() => {
    setGuestDrafts(getGuestDrafts());
  }, []);

  // Auto-save draft as user edits title or transcript
  useEffect(() => {
    if (!title.trim() && !transcript.trim()) return;
    const timer = window.setTimeout(() => {
      const saved = saveGuestDraft({
        id: activeDraftId || undefined,
        title: title || "Untitled Guest Recording",
        transcript,
        language,
      });
      if (saved) {
        if (!activeDraftId) setActiveDraftId(saved.id);
        setGuestDrafts(getGuestDrafts());
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [title, transcript, language, activeDraftId]);

  function restoreDraft(draft: GuestDraft) {
    setActiveDraftId(draft.id);
    setTitle(draft.title);
    updateTranscript(draft.transcript);
    if (draft.language) setLanguage(draft.language);
    setRecognitionMessage(`Restored saved guest draft: "${draft.title}"`);
  }

  function handleRemoveDraft(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    deleteGuestDraft(id);
    if (activeDraftId === id) setActiveDraftId(null);
    setGuestDrafts(getGuestDrafts());
  }

  async function copyTranscriptToClipboard() {
    if (!transcript.trim()) return;
    try {
      await navigator.clipboard.writeText(transcript);
      setCopySuccess(true);
      window.setTimeout(() => setCopySuccess(false), 2500);
    } catch {
      setError("The transcript could not be copied automatically. Select and copy the text manually.");
    }
  }

  useEffect(() => {
    const detectionTimer = window.setTimeout(() => {
      setSpeechSupported(Boolean(getSpeechRecognitionConstructor(window)));
    }, 0);

    return () => {
      window.clearTimeout(detectionTimer);
      keepRecognitionAliveRef.current = false;
      if (recognitionRestartTimerRef.current !== null) {
        window.clearTimeout(recognitionRestartTimerRef.current);
      }
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.onstop = null;
      }
      cleanupCaptureResources({
        recognition: recognitionRef.current,
        mediaRecorder: mediaRecorderRef.current,
        stream: streamRef.current,
        timerId: timerRef.current,
        clearTimer: window.clearInterval,
      });
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  function clearDurationTimer() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  function startDurationTimer() {
    clearDurationTimer();
    timerRef.current = window.setInterval(
      () => setSeconds((value) => value + 1),
      1000,
    );
  }

  function stopStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    clearDurationTimer();
  }

  function clearRecognitionRestart() {
    if (recognitionRestartTimerRef.current !== null) {
      window.clearTimeout(recognitionRestartTimerRef.current);
      recognitionRestartTimerRef.current = null;
    }
  }

  function beginRecognition(recognition: BrowserSpeechRecognition) {
    if (
      !keepRecognitionAliveRef.current ||
      recognitionDisabledRef.current ||
      recognitionRunningRef.current
    ) {
      return;
    }

    clearRecognitionRestart();
    recognitionSessionRef.current += 1;
    try {
      recognition.start();
    } catch (startError) {
      if (
        !(startError instanceof DOMException) ||
        startError.name !== "InvalidStateError"
      ) {
        keepRecognitionAliveRef.current = false;
        setRecognitionMessage(
          "Live speech recognition could not start. Audio is still being recorded; enter the transcript manually after stopping.",
        );
      }
    }
  }

  function handleRecognitionResult(event: BrowserSpeechRecognitionEvent) {
    const next = accumulateRecognitionResults(
      finalTranscriptRef.current,
      processedFinalKeysRef.current,
      event,
      recognitionSessionRef.current,
    );
    processedFinalKeysRef.current = next.processedFinalKeys;
    finalTranscriptRef.current = next.finalText;
    setTranscript(next.finalText);
    setInterimTranscript(next.interimText);
  }

  function startLiveRecognition() {
    const RecognitionConstructor = getSpeechRecognitionConstructor(window);
    if (!RecognitionConstructor) {
      setSpeechSupported(false);
      setRecognitionMessage(
        "Live speech recognition is unavailable in this browser. Your audio will still be recorded; enter the transcript manually after stopping.",
      );
      return;
    }

    setSpeechSupported(true);
    recognitionDisabledRef.current = false;
    keepRecognitionAliveRef.current = true;
    const recognition = new RecognitionConstructor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;
    recognition.onstart = () => {
      recognitionRunningRef.current = true;
      setRecognizing(true);
      setRecognitionMessage("");
    };
    recognition.onresult = handleRecognitionResult;
    recognition.onerror = (event) => {
      setRecognizing(false);
      const message = speechRecognitionErrorMessage(event.error);
      if (message) setRecognitionMessage(message);
      if (!shouldRestartRecognition(event.error)) {
        recognitionDisabledRef.current = event.error !== "aborted";
        keepRecognitionAliveRef.current = false;
      }
    };
    recognition.onend = () => {
      recognitionRunningRef.current = false;
      setRecognizing(false);
      setInterimTranscript("");
      if (
        keepRecognitionAliveRef.current &&
        !recognitionDisabledRef.current
      ) {
        clearRecognitionRestart();
        recognitionRestartTimerRef.current = window.setTimeout(() => {
          recognitionRestartTimerRef.current = null;
          beginRecognition(recognition);
        }, 300);
      }
    };
    recognitionRef.current = recognition;
    beginRecognition(recognition);
  }

  function stopLiveRecognition(useAbort = false) {
    keepRecognitionAliveRef.current = false;
    clearRecognitionRestart();
    const recognition = recognitionRef.current;
    if (!recognition) return;
    try {
      if (useAbort) recognition.abort();
      else recognition.stop();
    } catch {
      // The recognition instance may already be inactive.
    }
    setInterimTranscript("");
  }

  function replaceAudioPreview(file: File | null) {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    const nextUrl = file ? URL.createObjectURL(file) : "";
    audioUrlRef.current = nextUrl;
    setAudioUrl(nextUrl);
  }

  function cleanupPendingUpload(file: FileUploadResponse | null) {
    if (!file || !token) return;
    void api.deletePendingUpload(token, file.id).catch(() => {
      // Best-effort cleanup for a deliberately discarded pending upload.
    });
  }

  function resetTranscript() {
    finalTranscriptRef.current = "";
    processedFinalKeysRef.current = new Set();
    setTranscript("");
    setInterimTranscript("");
  }

  function setSelectedFile(file: File, clearTranscript: boolean) {
    if (file.size > MAX_FILE_SIZE) {
      setError("Audio file must not exceed 25 MB.");
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError(
        "Choose a FLAC, MP3, MP4, MPEG, M4A, OGG, WAV or WEBM audio file.",
      );
      return;
    }

    cleanupPendingUpload(uploadedFile);
    setUploadedFile(null);
    replaceAudioPreview(file);
    setAudioFile(file);
    setError("");
    setRecordingState("ready");
    if (clearTranscript) resetTranscript();
  }

  async function startRecording() {
    setError("");
    setRecognitionMessage("");
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
        "Voice recording is not supported by this browser. Use the upload option instead.",
      );
      return;
    }

    try {
      cleanupPendingUpload(uploadedFile);
      setUploadedFile(null);
      replaceAudioPreview(null);
      setAudioFile(null);
      resetTranscript();
      setSeconds(0);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 48000,
        },
      });
      streamRef.current = stream;
      const mimeType = selectSupportedMimeType(MediaRecorder);
      const recorderOptions: MediaRecorderOptions = { audioBitsPerSecond: 128000 };
      if (mimeType) recorderOptions.mimeType = mimeType;
      const recorder = new MediaRecorder(stream, recorderOptions);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        setError(
          "Audio recording stopped unexpectedly. Try recording again or upload an audio file.",
        );
      };
      recorder.onstop = async () => {
        const finalType = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: finalType });
        mediaRecorderRef.current = null;
        stopStream();

        if (blob.size === 0) {
          setRecordingState("idle");
          setError("No audio was captured. Please try recording again.");
          return;
        }

        const file = new File(
          [blob],
          `voice-note-${Date.now()}.${extensionForMimeType(finalType)}`,
          { type: finalType },
        );
        setSelectedFile(file, false);

        if (token) {
          setSaveStage("uploading");
          setRecognitionMessage("✨ Processing audio with Groq Whisper AI for lyrics & speech extraction...");
          try {
            const uploadResp = await api.uploadAudio(token, file);
            setUploadedFile(uploadResp);
            if (uploadResp.transcript) {
              updateTranscript(uploadResp.transcript);
              setRecognitionMessage("✅ High-accuracy AI transcription & song lyrics extracted with Groq Whisper AI.");
            }
          } catch {
            // Will retry upon save
          } finally {
            setSaveStage("idle");
          }
        }
      };

      recorder.start(1000);
      setRecordingState("recording");
      startDurationTimer();
      startLiveRecognition();
    } catch (permissionError) {
      stopLiveRecognition(true);
      stopStream();
      setRecordingState("idle");
      const denied =
        permissionError instanceof DOMException &&
        permissionError.name === "NotAllowedError";
      setError(
        denied
          ? "Microphone access was denied. Allow microphone access or upload an audio file."
          : "The microphone could not be started. Try again or upload an audio file.",
      );
    }
  }

  function pauseOrResume() {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    if (recorder.state === "recording") {
      recorder.pause();
      clearDurationTimer();
      stopLiveRecognition();
      setRecordingState("paused");
    } else if (recorder.state === "paused") {
      recorder.resume();
      setRecordingState("recording");
      startDurationTimer();
      if (recognitionRef.current && !recognitionDisabledRef.current) {
        keepRecognitionAliveRef.current = true;
        beginRecognition(recognitionRef.current);
      }
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    setRecordingState("stopping");
    clearDurationTimer();
    stopLiveRecognition();
    recorder.stop();
  }

  function discardAudio() {
    const pendingUpload = uploadedFile;
    keepRecognitionAliveRef.current = false;
    clearRecognitionRestart();
    if (mediaRecorderRef.current) mediaRecorderRef.current.onstop = null;
    cleanupCaptureResources({
      recognition: recognitionRef.current,
      mediaRecorder: mediaRecorderRef.current,
      stream: streamRef.current,
      timerId: timerRef.current,
      clearTimer: window.clearInterval,
    });
    cleanupPendingUpload(pendingUpload);

    recognitionRef.current = null;
    recognitionRunningRef.current = false;
    mediaRecorderRef.current = null;
    streamRef.current = null;
    timerRef.current = null;
    chunksRef.current = [];
    replaceAudioPreview(null);
    setAudioFile(null);
    setUploadedFile(null);
    setSeconds(0);
    setRecognizing(false);
    setRecognitionMessage("");
    setRecordingState("idle");
    setError("");
    resetTranscript();
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function changeMode(nextMode: "record" | "upload" | "type") {
    if (nextMode === mode) return;
    discardAudio();
    setMode(nextMode);
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file, true);

    if (token) {
      setSaveStage("uploading");
      setError("");
      try {
        const uploadResp = await api.uploadAudio(token, file);
        setUploadedFile(uploadResp);
        if (uploadResp.transcript) {
          updateTranscript(uploadResp.transcript);
          setRecognitionMessage("Audio file transcribed with Groq Whisper AI.");
        }
      } catch {
        // Will retry upon clicking save
      } finally {
        setSaveStage("idle");
      }
    }
  }

  function updateTranscript(value: string) {
    finalTranscriptRef.current = value;
    setTranscript(value);
  }

  async function saveNote() {
    if (saveInFlightRef.current) return;
    const trimmedTitle = title.trim();
    const trimmedTranscript = transcript.trim();

    if (!trimmedTitle) {
      setError("Enter a title for this note.");
      return;
    }
    if (!trimmedTranscript) {
      setError("Enter or record a transcript before saving.");
      return;
    }
    if (!audioFile) {
      setError("Record or upload an audio file first.");
      return;
    }
    if (!token) {
      setGuestPromptOpen(true);
      return;
    }
    if (
      recordingState === "recording" ||
      recordingState === "paused" ||
      recordingState === "stopping"
    ) {
      setError("Stop the recording before saving.");
      return;
    }

    saveInFlightRef.current = true;
    setError("");
    try {
      const result = await uploadAndCreateVoiceNote({
        client: api,
        token,
        audioFile,
        existingUpload: uploadedFile,
        title: trimmedTitle,
        content: trimmedTranscript,
        onStage: setSaveStage,
      });
      setUploadedFile(result.uploadedFile);
      router.push(`/notes/${result.note.id}`);
    } catch (saveError) {
      const originalError =
        saveError instanceof VoiceNoteSaveError
          ? saveError.originalError
          : saveError;
      if (
        saveError instanceof VoiceNoteSaveError &&
        saveError.uploadedFile
      ) {
        setUploadedFile(saveError.uploadedFile);
      }
      if (
        originalError instanceof ApiClientError &&
        originalError.status === 401
      ) {
        logout();
        router.replace("/login?next=%2Fnotes%2Fnew");
        return;
      }

      const retryMessage =
        saveError instanceof VoiceNoteSaveError &&
        saveError.stage === "saving" &&
        saveError.uploadedFile
          ? " Your audio is already uploaded. Correct any validation issue, then choose Retry saving note."
          : "";
      setError(`${getErrorMessage(originalError)}${retryMessage}`);
    } finally {
      saveInFlightRef.current = false;
      setSaveStage("idle");
    }
  }

  const isRecording = recordingState === "recording";
  const isPaused = recordingState === "paused";
  const isCapturing = isRecording || isPaused || recordingState === "stopping";
  const isBusy = saveStage !== "idle";
  const hasAudio = Boolean(audioFile);
  const recognitionStatus =
    speechSupported === false
      ? "Manual transcript"
      : recognizing
        ? "Recognizing speech"
        : isPaused
          ? "Recognition paused"
          : isRecording
            ? "Starting recognition"
            : transcript
              ? "Transcript ready"
              : "Waiting";
  const canSave =
    Boolean(title.trim()) &&
    Boolean(transcript.trim()) &&
    (mode === "type" || hasAudio) &&
    !isCapturing &&
    !isBusy;

  return (
    <div className="new-note-page">
      <Link href="/notes" className="back-link">
        <ArrowLeft aria-hidden="true" /> Back to notes
      </Link>
      <header className="centered-page-heading">
        <span className="page-kicker">New voice note</span>
        <h1>What would you like to capture?</h1>
        <p>Record with live browser transcription or upload audio and enter its transcript.</p>
      </header>

      {guestDrafts.length > 0 && (
        <section
          className="guest-drafts-banner"
          style={{
            background: "var(--surface-soft)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "1rem 1.25rem",
            marginBottom: "1.5rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <History aria-hidden="true" size={18} />
            <strong style={{ fontSize: "0.95rem" }}>Saved Local Drafts (Come Back Anytime)</strong>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {guestDrafts.map((d) => (
              <div
                key={d.id}
                onClick={() => restoreDraft(d)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.4rem 0.75rem",
                  borderRadius: "var(--radius-sm)",
                  background: activeDraftId === d.id ? "var(--primary-soft)" : "var(--surface)",
                  border: activeDraftId === d.id ? "1.5px solid var(--primary)" : "1px solid var(--border)",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: 500,
                }}
              >
                <Bookmark aria-hidden="true" size={14} />
                <span>{d.title || "Untitled Draft"}</span>
                <button
                  type="button"
                  onClick={(e) => handleRemoveDraft(e, d.id)}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    cursor: "pointer",
                    color: "var(--text-muted)",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                  title="Remove draft"
                >
                  <Trash2 aria-hidden="true" size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mode-tabs" role="tablist" aria-label="Audio source">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "record"}
          className={mode === "record" ? "active" : ""}
          onClick={() => changeMode("record")}
          disabled={isBusy}
        >
          <Mic aria-hidden="true" /> Record
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          className={mode === "upload" ? "active" : ""}
          onClick={() => changeMode("upload")}
          disabled={isBusy}
        >
          <Upload aria-hidden="true" /> Upload audio
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "type"}
          className={mode === "type" ? "active" : ""}
          onClick={() => changeMode("type")}
          disabled={isBusy}
        >
          <PencilLine aria-hidden="true" /> Type note
        </button>
      </div>

      <section className="recording-card">
        <div className="note-setup-grid">
          <label className="field-label">
            Note title
            <input
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              placeholder="e.g. Monday team meeting"
              disabled={isBusy}
              required
            />
          </label>
          {mode === "record" && (
            <label className="field-label">
              Recognition language
              <input
                className="input"
                list="recognition-language-options"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                disabled={isCapturing || isBusy}
                aria-describedby="recognition-language-help"
                pattern="[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*"
                title="Enter a language tag such as en-US."
                placeholder="en-US"
                required
              />
              <datalist id="recognition-language-options">
                {RECOGNITION_LANGUAGES.map((option) => (
                  <option value={option.value} key={option.value}>
                    {option.label}
                  </option>
                ))}
              </datalist>
              <small id="recognition-language-help">Enter a language tag such as en-US before recording.</small>
            </label>
          )}
        </div>

        {error && <InlineAlert>{error}</InlineAlert>}
        {recognitionMessage && (
          <p className="recognition-notice" role="status">
            {recognitionMessage}
          </p>
        )}
        {speechSupported === false && mode === "record" && !recognitionMessage && (
          <p className="recognition-notice" role="status">
            Live speech recognition is unavailable in this browser. Audio recording still works, and you can type the transcript after stopping.
          </p>
        )}

        <div className="capture-status-grid" aria-live="polite">
          <span className={`capture-status ${isRecording ? "active recording" : ""}`}>
            <i aria-hidden="true" /> Recording: {recordingStatusLabel(recordingState)}
          </span>
          <span className={`capture-status ${recognizing ? "active recognizing" : ""}`}>
            <i aria-hidden="true" /> Recognition: {recognitionStatus}
          </span>
          <span className={`capture-status ${saveStage === "uploading" || uploadedFile ? "active" : ""}`}>
            <i aria-hidden="true" /> Upload: {saveStage === "uploading" ? "Uploading audio" : uploadedFile ? "Uploaded" : "Pending"}
          </span>
          <span className={`capture-status ${saveStage === "saving" ? "active" : ""}`}>
            <i aria-hidden="true" /> Save: {saveStage === "saving" ? "Saving note" : "Pending"}
          </span>
        </div>

        {mode === "record" ? (
          <div className="recorder-area">
            <strong className="recording-timer">{formatTimer(seconds)}</strong>
            <Waveform active={isRecording} />
            {recordingState === "idle" && (
              <button
                type="button"
                className="record-button"
                onClick={() => void startRecording()}
                aria-label="Start recording and live speech recognition"
                disabled={isBusy}
              >
                <Mic aria-hidden="true" />
              </button>
            )}
            {(isRecording || isPaused) && (
              <div className="record-control-row">
                <button
                  type="button"
                  className="round-control"
                  onClick={pauseOrResume}
                  aria-label={isRecording ? "Pause recording" : "Resume recording"}
                >
                  {isRecording ? <Pause aria-hidden="true" /> : <Mic aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  className="record-button recording"
                  onClick={stopRecording}
                  aria-label="Stop recording and speech recognition"
                >
                  <Square aria-hidden="true" />
                </button>
              </div>
            )}
            {recordingState === "stopping" && <Spinner />}
            {hasAudio && (
              <div className="audio-ready">
                <FileAudio aria-hidden="true" />
                <div>
                  <strong>Recording ready</strong>
                  <small>Review the audio and transcript before saving.</small>
                </div>
              </div>
            )}
            <p className="recording-help">
              {recordingState === "idle"
                ? "Microphone permission is requested only when you press Record."
                : isRecording
                  ? "Recording and listening for speech…"
                  : isPaused
                    ? "Recording and recognition paused"
                    : recordingState === "stopping"
                      ? "Finishing your recording…"
                      : "Your recording is ready"}
            </p>
          </div>
        ) : (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm,.flac,.mp4,.mpeg,.mpga"
              onChange={handleFileChange}
              hidden
            />
            <button
              type="button"
              className={`upload-zone ${hasAudio ? "has-file" : ""}`}
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              aria-label={hasAudio ? "Choose another audio file" : "Choose an audio file"}
            >
              <span className="upload-icon">
                {hasAudio ? <FileAudio aria-hidden="true" /> : <Upload aria-hidden="true" />}
              </span>
              <strong>{hasAudio ? audioFile?.name : "Choose an audio recording"}</strong>
              <small>
                {hasAudio
                  ? `${(audioFile!.size / 1024 / 1024).toFixed(2)} MB selected`
                  : "MP3, M4A, WAV, OGG, FLAC or WEBM up to 25 MB"}
              </small>
              <span className="button button-secondary" aria-hidden="true">
                {hasAudio ? "Choose another file" : "Browse files"}
              </span>
            </button>
          </>
        )}

        {mode === "record" && (isCapturing || transcript || interimTranscript) && (
          <section className="live-transcript" aria-live="polite" aria-label="Live speech transcript">
            <strong>Live transcript</strong>
            <p>{transcript || "Final recognized words will appear here."}</p>
            <p className="interim-transcript">
              <span>Speaking now:</span>{" "}
              {interimTranscript || (recognizing ? "Listening…" : "No interim speech")}
            </p>
          </section>
        )}

        {audioUrl && (
          <audio className="audio-preview" src={audioUrl} controls preload="metadata">
            Your browser does not support audio playback.
          </audio>
        )}

        <div className="transcript-header-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem", marginTop: "1.5rem" }}>
          <label className="field-label transcript-input-label" htmlFor="new-note-transcript" style={{ margin: 0 }}>
            Transcript
          </label>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <TextToSpeech text={transcript} buttonSize="small" />
            <button
              type="button"
              className="button button-primary"
              onClick={() => setAiDrawerOpen(true)}
              disabled={!transcript.trim()}
              style={{ padding: "0.375rem 0.75rem", fontSize: "0.875rem" }}
            >
              <Globe aria-hidden="true" /> Translate & Keep Both
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setAiDrawerOpen(true)}
              disabled={!transcript.trim()}
              style={{ padding: "0.375rem 0.75rem", fontSize: "0.875rem" }}
            >
              <Sparkles aria-hidden="true" /> AI Tools
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setExportModalOpen(true)}
              disabled={!transcript.trim()}
              style={{ padding: "0.375rem 0.75rem", fontSize: "0.875rem" }}
            >
              <Share2 aria-hidden="true" /> Export & Share
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => void copyTranscriptToClipboard()}
              disabled={!transcript.trim()}
              style={{ padding: "0.375rem 0.75rem", fontSize: "0.875rem" }}
            >
              {copySuccess ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copySuccess ? "Copied!" : "Copy transcript"}
            </button>
          </div>
        </div>
        <textarea
          id="new-note-transcript"
          className="new-note-transcript"
            value={transcript}
            onChange={(event) => updateTranscript(event.target.value)}
            maxLength={MAX_TRANSCRIPT_LENGTH}
            readOnly={isCapturing}
            disabled={isBusy}
            required
            aria-describedby="transcript-help transcript-count"
            placeholder={
              mode === "upload" || speechSupported === false
                ? "Enter the transcript here…"
                : "Your final live transcript will appear here while recording…"
            }
          />
        <span className="transcript-meta">
          <small id="transcript-help">
            {isCapturing
              ? "Stop recording before editing."
              : "Review and correct the text before saving."}
          </small>
          <small id="transcript-count">{transcript.length.toLocaleString()} / {MAX_TRANSCRIPT_LENGTH.toLocaleString()}</small>
        </span>

        {uploadedFile && !isBusy && (
          <p className="retry-note" role="status">
            Audio upload complete. Retrying will reuse this upload and only attempt to save the note.
          </p>
        )}

        <div className="recording-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={discardAudio}
            disabled={(!hasAudio && !isCapturing) || isBusy}
          >
            <RotateCcw aria-hidden="true" /> Discard
          </button>
          <button
            type="button"
            className="button button-primary"
            onClick={() => void saveNote()}
            disabled={!canSave}
          >
            {isBusy && <Spinner size="small" />}
            {saveStage === "uploading"
              ? "Uploading audio…"
              : saveStage === "saving"
                ? "Saving note…"
                : uploadedFile
                  ? "Retry saving note"
                  : "Save voice note"}
          </button>
        </div>
      </section>

      <Modal
        open={guestPromptOpen}
        title="Save this note to your account"
        onClose={() => setGuestPromptOpen(false)}
        actions={
          <>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setGuestPromptOpen(false)}
            >
              Cancel
            </button>
            <Link
              href={`/login?next=${encodeURIComponent("/notes/new")}`}
              className="button button-secondary"
            >
              <LogIn aria-hidden="true" /> Log in
            </Link>
            <Link
              href={`/register?next=${encodeURIComponent("/notes/new")}`}
              className="button button-primary"
            >
              <UserPlus aria-hidden="true" /> Create account
            </Link>
          </>
        }
      >
        <p>
          You are currently using VoxNote in guest mode. Log in or create a free account to save this note and audio to your library permanently.
        </p>
      </Modal>

      <AiInsightsDrawer
        open={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
        transcript={transcript}
        onApplyTranscript={(newText) => updateTranscript(newText)}
      />

      <ExportShareModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        title={title}
        transcript={transcript}
      />
    </div>
  );
}
