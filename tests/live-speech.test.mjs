import test from "node:test";
import assert from "node:assert/strict";
import liveSpeech from "../.test-dist/src/lib/live-speech.js";

const {
  VoiceNoteSaveError,
  accumulateRecognitionResults,
  cleanupCaptureResources,
  getSpeechRecognitionConstructor,
  uploadAndCreateVoiceNote,
} = liveSpeech;

function recognitionResults(items) {
  return Object.assign(
    { length: items.length },
    Object.fromEntries(items.map((item, index) => [index, item])),
  );
}

function result(transcript, isFinal) {
  return { 0: { transcript }, isFinal };
}

const uploadResponse = {
  id: "file-123",
  fileUrl: "https://cdn.example.test/voice.webm",
  publicId: "voice-123",
  originalFileName: "voice.webm",
  format: "webm",
  resourceType: "video",
  contentType: "audio/webm",
  fileSizeBytes: 1024,
  category: "AUDIO",
  usageType: "VOICE_NOTE",
};

const savedNote = {
  id: "note-456",
  title: "Morning note",
  content: "Hello world",
  audioUrl: uploadResponse.fileUrl,
  originalFilename: "voice.webm",
  createdAt: "2026-07-14T00:00:00Z",
  updatedAt: "2026-07-14T00:00:00Z",
};

test("accumulates final speech once and keeps interim speech separate", () => {
  const firstEvent = {
    resultIndex: 0,
    results: recognitionResults([
      result(" Hello ", true),
      result(" wor", false),
    ]),
  };
  const first = accumulateRecognitionResults("", new Set(), firstEvent, 1);

  assert.equal(first.finalText, "Hello");
  assert.equal(first.interimText, "wor");

  const duplicate = accumulateRecognitionResults(
    first.finalText,
    first.processedFinalKeys,
    firstEvent,
    1,
  );
  assert.equal(duplicate.finalText, "Hello");

  const completed = accumulateRecognitionResults(
    duplicate.finalText,
    duplicate.processedFinalKeys,
    {
      resultIndex: 1,
      results: recognitionResults([
        result("Hello", true),
        result(" world ", true),
      ]),
    },
    1,
  );
  assert.equal(completed.finalText, "Hello world");
  assert.equal(completed.interimText, "");
});

test("returns the manual-transcript fallback when SpeechRecognition is unavailable", () => {
  assert.equal(getSpeechRecognitionConstructor({}), null);
  assert.equal(getSpeechRecognitionConstructor(undefined), null);
});

test("cleanup aborts recognition, stops recording, clears the timer, and releases tracks", () => {
  const calls = [];
  cleanupCaptureResources({
    recognition: { abort: () => calls.push("recognition.abort") },
    mediaRecorder: {
      state: "recording",
      stop: () => calls.push("recorder.stop"),
    },
    stream: {
      getTracks: () => [
        { stop: () => calls.push("track-1.stop") },
        { stop: () => calls.push("track-2.stop") },
      ],
    },
    timerId: 42,
    clearTimer: (timerId) => calls.push(`timer.${timerId}.clear`),
  });

  assert.deepEqual(calls, [
    "recognition.abort",
    "recorder.stop",
    "timer.42.clear",
    "track-1.stop",
    "track-2.stop",
  ]);
});

test("uploads before creating and sends the current backend payload", async () => {
  const calls = [];
  const stages = [];
  const audioFile = { name: "voice.webm" };
  const client = {
    async uploadAudio(token, file) {
      calls.push(["upload", token, file]);
      return uploadResponse;
    },
    async createNote(token, payload) {
      calls.push(["create", token, payload]);
      return savedNote;
    },
  };

  const resultValue = await uploadAndCreateVoiceNote({
    client,
    token: "jwt-token",
    audioFile,
    existingUpload: null,
    title: "  Morning note  ",
    content: "  Hello world  ",
    onStage: (stage) => stages.push(stage),
  });

  assert.deepEqual(stages, ["uploading", "saving"]);
  assert.equal(calls[0][0], "upload");
  assert.equal(calls[1][0], "create");
  assert.deepEqual(calls[1][2], {
    title: "Morning note",
    audioFileId: "file-123",
    content: "Hello world",
  });
  assert.equal(resultValue.note.id, "note-456");
});

test("a retry reuses the completed upload and preserves it after create failure", async () => {
  let uploadCalls = 0;
  const createFailure = new Error("Validation failed");
  const client = {
    async uploadAudio() {
      uploadCalls += 1;
      return uploadResponse;
    },
    async createNote() {
      throw createFailure;
    },
  };

  await assert.rejects(
    uploadAndCreateVoiceNote({
      client,
      token: "jwt-token",
      audioFile: { name: "voice.webm" },
      existingUpload: uploadResponse,
      title: "Morning note",
      content: "Hello world",
    }),
    (error) => {
      assert.ok(error instanceof VoiceNoteSaveError);
      assert.equal(error.stage, "saving");
      assert.equal(error.uploadedFile, uploadResponse);
      assert.equal(error.originalError, createFailure);
      return true;
    },
  );
  assert.equal(uploadCalls, 0);
});
