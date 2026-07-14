import type {
  CreateNotePayload,
  FileUploadResponse,
  Note,
} from "@/src/types";

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

export interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

export interface BrowserSpeechRecognitionErrorEvent {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export interface BrowserSpeechRecognitionConstructor {
  new (): BrowserSpeechRecognition;
}

interface SpeechRecognitionWindow {
  SpeechRecognition?: BrowserSpeechRecognitionConstructor;
  webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
}

export interface TranscriptAccumulator {
  finalText: string;
  interimText: string;
  processedFinalKeys: Set<string>;
}

export interface VoiceNoteApi {
  uploadAudio(token: string, audio: File): Promise<FileUploadResponse>;
  createNote(token: string, payload: CreateNotePayload): Promise<Note>;
}

export type SaveStage = "uploading" | "saving";

export class VoiceNoteSaveError extends Error {
  readonly originalError: unknown;
  readonly uploadedFile: FileUploadResponse | null;
  readonly stage: SaveStage;

  constructor(
    originalError: unknown,
    uploadedFile: FileUploadResponse | null,
    stage: SaveStage,
  ) {
    super(
      originalError instanceof Error
        ? originalError.message
        : "The voice note could not be saved.",
    );
    this.name = "VoiceNoteSaveError";
    this.originalError = originalError;
    this.uploadedFile = uploadedFile;
    this.stage = stage;
  }
}

export function getSpeechRecognitionConstructor(
  browserWindow: unknown,
): BrowserSpeechRecognitionConstructor | null {
  const speechWindow = browserWindow as SpeechRecognitionWindow | undefined;
  return (
    speechWindow?.SpeechRecognition ??
    speechWindow?.webkitSpeechRecognition ??
    null
  );
}

function joinTranscript(current: string, segment: string): string {
  return [current.trim(), segment.trim()].filter(Boolean).join(" ");
}

export function accumulateRecognitionResults(
  currentFinalText: string,
  processedFinalKeys: ReadonlySet<string>,
  event: BrowserSpeechRecognitionEvent,
  sessionId: number,
): TranscriptAccumulator {
  let finalText = currentFinalText;
  const nextProcessedKeys = new Set(processedFinalKeys);
  const interimSegments: string[] = [];

  for (let index = event.resultIndex; index < event.results.length; index += 1) {
    const result = event.results[index];
    const segment = result?.[0]?.transcript?.trim() ?? "";
    if (!segment) continue;

    if (result.isFinal) {
      const resultKey = `${sessionId}:${index}`;
      if (!nextProcessedKeys.has(resultKey)) {
        finalText = joinTranscript(finalText, segment);
        nextProcessedKeys.add(resultKey);
      }
    } else {
      interimSegments.push(segment);
    }
  }

  return {
    finalText,
    interimText: interimSegments.join(" "),
    processedFinalKeys: nextProcessedKeys,
  };
}

export function speechRecognitionErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case "not-allowed":
    case "service-not-allowed":
      return "Live speech recognition permission was denied. Audio recording can continue; enter the transcript manually after stopping.";
    case "no-speech":
      return "No speech was detected. Keep speaking; live recognition will try to resume while recording.";
    case "audio-capture":
      return "Live recognition could not access the microphone. Audio recording can continue; enter the transcript manually after stopping.";
    case "network":
      return "The browser speech service reported a network problem. Live recognition will retry while recording.";
    case "language-not-supported":
      return "The selected recognition language is not supported by this browser. Choose another language or enter the transcript manually.";
    case "bad-grammar":
      return "The browser could not start speech recognition for the selected language. Enter the transcript manually after recording.";
    case "aborted":
      return "";
    default:
      return "Live speech recognition stopped unexpectedly. Audio recording can continue; enter the transcript manually after stopping.";
  }
}

export function shouldRestartRecognition(errorCode: string): boolean {
  return errorCode === "no-speech" || errorCode === "network";
}

const PREFERRED_MIME_TYPES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
  "audio/mp4",
];

export function selectSupportedMimeType(
  mediaRecorderConstructor:
    | Pick<typeof MediaRecorder, "isTypeSupported">
    | undefined,
): string {
  if (!mediaRecorderConstructor) return "";
  return (
    PREFERRED_MIME_TYPES.find((type) =>
      mediaRecorderConstructor.isTypeSupported(type),
    ) ?? ""
  );
}

export function extensionForMimeType(mimeType: string): string {
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("mp4")) return "m4a";
  return "webm";
}

interface CleanupCaptureOptions {
  recognition: Pick<BrowserSpeechRecognition, "abort"> | null;
  mediaRecorder: Pick<MediaRecorder, "state" | "stop"> | null;
  stream: Pick<MediaStream, "getTracks"> | null;
  timerId: number | null;
  clearTimer: (timerId: number) => void;
}

export function cleanupCaptureResources({
  recognition,
  mediaRecorder,
  stream,
  timerId,
  clearTimer,
}: CleanupCaptureOptions): void {
  try {
    recognition?.abort();
  } catch {
    // The recognition instance may already be inactive.
  }

  try {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
  } catch {
    // The recorder may already be stopping.
  }

  if (timerId !== null) clearTimer(timerId);
  stream?.getTracks().forEach((track) => track.stop());
}

interface UploadAndCreateVoiceNoteOptions {
  client: VoiceNoteApi;
  token: string;
  audioFile: File;
  existingUpload: FileUploadResponse | null;
  title: string;
  content: string;
  onStage?: (stage: SaveStage) => void;
}

export async function uploadAndCreateVoiceNote({
  client,
  token,
  audioFile,
  existingUpload,
  title,
  content,
  onStage,
}: UploadAndCreateVoiceNoteOptions): Promise<{
  note: Note;
  uploadedFile: FileUploadResponse;
}> {
  let uploadedFile = existingUpload;
  let stage: SaveStage = uploadedFile ? "saving" : "uploading";

  try {
    if (!uploadedFile) {
      onStage?.("uploading");
      uploadedFile = await client.uploadAudio(token, audioFile);
    }

    stage = "saving";
    onStage?.("saving");
    const payload: CreateNotePayload = {
      title: title.trim(),
      audioFileId: uploadedFile.id,
      content: content.trim(),
    };
    const note = await client.createNote(token, payload);
    return { note, uploadedFile };
  } catch (error) {
    throw new VoiceNoteSaveError(error, uploadedFile, stage);
  }
}
