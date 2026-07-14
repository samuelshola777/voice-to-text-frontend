"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileAudio, Mic, Pause, RotateCcw, Square, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { InlineAlert, Spinner } from "@/src/components/ui";
import { Waveform } from "@/src/components/waveform";
import { api, getErrorMessage } from "@/src/lib/api";
import { formatTimer } from "@/src/lib/format";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["flac", "mp3", "mp4", "mpeg", "mpga", "m4a", "ogg", "wav", "webm"];

function preferredMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const types = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
  return types.find((type) => MediaRecorder.isTypeSupported(type)) ?? "";
}

function extensionForMime(type: string): string {
  if (type.includes("ogg")) return "ogg";
  if (type.includes("mp4")) return "m4a";
  return "webm";
}

export default function NewNotePage() {
  const { token } = useAuth();
  const router = useRouter();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<"record" | "upload">("record");
  const [title, setTitle] = useState("");
  const [recordingState, setRecordingState] = useState<"idle" | "recording" | "paused" | "ready">("idle");
  const [seconds, setSeconds] = useState(0);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [processingLabel, setProcessingLabel] = useState("");

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopStream();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl, stopStream]);

  function setSelectedFile(file: File) {
    if (file.size > MAX_FILE_SIZE) {
      setError("Audio file must not exceed 25 MB.");
      setRecordingState("idle");
      return;
    }
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError("Choose a FLAC, MP3, MP4, MPEG, M4A, OGG, WAV or WEBM audio file.");
      setRecordingState("idle");
      return;
    }
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(file);
    setAudioUrl(URL.createObjectURL(file));
    setError("");
    setRecordingState("ready");
  }

  async function startRecording() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice recording is not supported by this browser. Use the upload option instead.");
      return;
    }
    try {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioFile(null);
      setAudioUrl("");
      setSeconds(0);
      chunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = preferredMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const finalType = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: finalType });
        const extension = extensionForMime(finalType);
        const file = new File([blob], `voice-note-${Date.now()}.${extension}`, { type: finalType });
        setSelectedFile(file);
        stopStream();
      };
      recorder.start(1000);
      setRecordingState("recording");
      timerRef.current = setInterval(() => setSeconds((value) => value + 1), 1000);
    } catch (permissionError) {
      stopStream();
      const denied = permissionError instanceof DOMException && permissionError.name === "NotAllowedError";
      setError(denied ? "Microphone access was denied. Allow microphone access or upload an audio file." : "The microphone could not be started. Try again or upload an audio file.");
    }
  }

  function pauseOrResume() {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;
    if (recorder.state === "recording") {
      recorder.pause();
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
      setRecordingState("paused");
    } else if (recorder.state === "paused") {
      recorder.resume();
      timerRef.current = setInterval(() => setSeconds((value) => value + 1), 1000);
      setRecordingState("recording");
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  function discardAudio() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.onstop = null;
      mediaRecorderRef.current.stop();
    }
    stopStream();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(null);
    setAudioUrl("");
    setSeconds(0);
    setRecordingState("idle");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) setSelectedFile(file);
  }

  async function saveNote() {
    if (!title.trim()) {
      setError("Enter a title for this note.");
      return;
    }
    if (!audioFile || !token) {
      setError("Record or upload an audio file first.");
      return;
    }
    setSubmitting(true);
    setError("");
    setProcessingLabel("Uploading audio to Cloudinary…");
    let uploadedFileId: string | null = null;
    try {
      const uploadedFile = await api.uploadAudio(token, audioFile);
      uploadedFileId = uploadedFile.id;
      setProcessingLabel("Converting your audio into text…");
      const note = await api.createNote(token, title.trim(), uploadedFile.fileUrl);
      router.push(`/notes/${note.id}`);
    } catch (requestError) {
      if (uploadedFileId) {
        try {
          await api.deletePendingUpload(token, uploadedFileId);
        } catch {
          // Best-effort cleanup: the upload may already be attached to a completed note.
        }
      }
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
      setProcessingLabel("");
    }
  }

  const isRecording = recordingState === "recording";
  const isPaused = recordingState === "paused";
  const hasAudio = Boolean(audioFile);

  return (
    <div className="new-note-page">
      <Link href="/notes" className="back-link"><ArrowLeft aria-hidden="true" /> Back to notes</Link>
      <header className="centered-page-heading"><span className="page-kicker">New voice note</span><h1>What would you like to capture?</h1><p>Record your voice now or upload an existing audio file.</p></header>

      <div className="mode-tabs" role="tablist" aria-label="Audio source">
        <button type="button" role="tab" aria-selected={mode === "record"} className={mode === "record" ? "active" : ""} onClick={() => { discardAudio(); setMode("record"); }}><Mic aria-hidden="true" /> Record</button>
        <button type="button" role="tab" aria-selected={mode === "upload"} className={mode === "upload" ? "active" : ""} onClick={() => { discardAudio(); setMode("upload"); }}><Upload aria-hidden="true" /> Upload audio</button>
      </div>

      <section className="recording-card">
        <label className="field-label">Note title<input className="input" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="e.g. Monday team meeting" disabled={submitting} /></label>
        {error && <InlineAlert>{error}</InlineAlert>}

        {mode === "record" ? (
          <div className="recorder-area">
            <strong className="recording-timer">{formatTimer(seconds)}</strong>
            <Waveform active={isRecording} />
            {recordingState === "idle" && <button type="button" className="record-button" onClick={() => void startRecording()} aria-label="Start recording"><Mic aria-hidden="true" /></button>}
            {(isRecording || isPaused) && <div className="record-control-row"><button type="button" className="round-control" onClick={pauseOrResume} aria-label={isRecording ? "Pause recording" : "Resume recording"}>{isRecording ? <Pause /> : <Mic />}</button><button type="button" className="record-button recording" onClick={stopRecording} aria-label="Stop recording"><Square aria-hidden="true" /></button></div>}
            {hasAudio && <div className="audio-ready"><FileAudio aria-hidden="true" /><div><strong>Recording ready</strong><small>Listen before sending it for transcription.</small></div></div>}
            <p className="recording-help">{recordingState === "idle" ? "Tap the microphone to begin" : isRecording ? "Recording… speak clearly" : isPaused ? "Recording paused" : "Your recording is ready"}</p>
          </div>
        ) : (
          <div className={`upload-zone ${hasAudio ? "has-file" : ""}`} onClick={() => !submitting && fileInputRef.current?.click()}>
            <input ref={fileInputRef} type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm,.flac,.mp4,.mpeg,.mpga" onChange={handleFileChange} hidden />
            <span className="upload-icon">{hasAudio ? <FileAudio aria-hidden="true" /> : <Upload aria-hidden="true" />}</span>
            <h2>{hasAudio ? audioFile?.name : "Choose an audio recording"}</h2>
            <p>{hasAudio ? `${(audioFile!.size / 1024 / 1024).toFixed(2)} MB selected` : "MP3, M4A, WAV, OGG, FLAC or WEBM up to 25 MB"}</p>
            <button type="button" className="button button-secondary">{hasAudio ? "Choose another file" : "Browse files"}</button>
          </div>
        )}

        {audioUrl && <audio className="audio-preview" src={audioUrl} controls preload="metadata">Your browser does not support audio playback.</audio>}

        <div className="recording-actions">
          <button type="button" className="button button-secondary" onClick={discardAudio} disabled={!hasAudio || submitting}><RotateCcw aria-hidden="true" /> Discard</button>
          <button type="button" className="button button-primary" onClick={() => void saveNote()} disabled={!hasAudio || submitting}>{submitting && <Spinner size="small" />}{submitting ? processingLabel : "Upload, transcribe and save"}</button>
        </div>
        {submitting && <p className="processing-note">Long recordings may take a little while. Keep this page open.</p>}
      </section>
    </div>
  );
}
