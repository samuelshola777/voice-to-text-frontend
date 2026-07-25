import type {
  ApiErrorResponse,
  AuthResponse,
  CreateNotePayload,
  FileUploadResponse,
  HealthResponse,
  KeepAliveResponse,
  Note,
  PageResponse,
} from "@/src/types";

const configuredBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api/v1";

const rawBaseUrl = configuredBaseUrl.replace(/\/$/, "");
const API_BASE_URL = rawBaseUrl.endsWith("/api/v1")
  ? rawBaseUrl
  : `${rawBaseUrl}/api/v1`;

export class ApiClientError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    if (response.status === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }

  let body: ApiErrorResponse = {};
  try {
    body = (await response.json()) as ApiErrorResponse;
  } catch {
    body = {};
  }

  throw new ApiClientError(
    body.message ?? "The request could not be completed.",
    response.status,
    body.fieldErrors ?? {},
  );
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      "Unable to reach the server. Check that the backend is running.",
      0,
    );
  }
  return parseResponse<T>(response);
}

export const api = {
  health() {
    return request<HealthResponse>("/health");
  },

  keepAlive() {
    return request<KeepAliveResponse>("/system/keep-alive");
  },

  register(payload: { username: string; email: string; password: string }) {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  listNotes(token: string, page = 0, size = 50) {
    const query = new URLSearchParams({
      page: String(Math.max(0, page)),
      size: String(Math.min(Math.max(1, size), 50)),
    });
    return request<PageResponse<Note>>(`/notes?${query.toString()}`, {}, token);
  },

  getNote(token: string, noteId: string) {
    return request<Note>(`/notes/${encodeURIComponent(noteId)}`, {}, token);
  },

  uploadAudio(token: string, audio: File) {
    const formData = new FormData();
    formData.append("file", audio);
    return request<FileUploadResponse>(
      "/files/upload",
      { method: "POST", body: formData },
      token,
    );
  },

  deletePendingUpload(token: string, fileId: string) {
    return request<void>(
      `/files/${encodeURIComponent(fileId)}`,
      { method: "DELETE" },
      token,
    );
  },

  createNote(token: string, payload: CreateNotePayload) {
    return request<Note>(
      "/notes",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token,
    );
  },

  updateNote(
    token: string,
    noteId: string,
    payload: { title: string; content: string },
  ) {
    return request<Note>(
      `/notes/${encodeURIComponent(noteId)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      token,
    );
  },

  deleteNote(token: string, noteId: string) {
    return request<void>(
      `/notes/${encodeURIComponent(noteId)}`,
      { method: "DELETE" },
      token,
    );
  },

  aiSummarize(text: string) {
    return request<{ result: string }>("/ai/summarize", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  },

  aiTranslate(text: string, targetLanguage: string) {
    return request<{ result: string }>("/ai/translate", {
      method: "POST",
      body: JSON.stringify({ text, targetLanguage }),
    });
  },

  aiFormatTemplate(text: string, templateType: string) {
    return request<{ result: string }>("/ai/format-template", {
      method: "POST",
      body: JSON.stringify({ text, templateType }),
    });
  },

  aiAsk(text: string, question: string) {
    return request<{ result: string }>("/ai/ask", {
      method: "POST",
      body: JSON.stringify({ text, question }),
    });
  },

  aiAnalyzeMusic(text: string) {
    return request<{ result: string }>("/ai/analyze-music", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  },

  adminGetStats() {
    return request<import("@/src/types").AdminStats>("/admin/stats");
  },

  adminGetUsers() {
    return request<import("@/src/types").AdminUserItem[]>("/admin/users");
  },

  adminGetNotes() {
    return request<import("@/src/types").AdminNoteItem[]>("/admin/notes");
  },

  submitFeedback(payload: import("@/src/types").CreateFeedbackPayload, token?: string | null) {
    return request<import("@/src/types").FeedbackItem>(
      "/feedback",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      token ?? undefined,
    );
  },

  adminGetFeedback(page = 0, size = 50) {
    return request<import("@/src/types").PageResponse<import("@/src/types").FeedbackItem>>(
      `/admin/feedback?page=${page}&size=${size}`,
    );
  },

  adminUpdateFeedbackStatus(id: string, status: "REVIEWED" | "RESOLVED" | "NEW") {
    return request<import("@/src/types").FeedbackItem>(
      `/admin/feedback/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      },
    );
  },

  adminGetFeedbackStats() {
    return request<import("@/src/types").FeedbackStats>("/admin/feedback/stats");
  },
};

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    const fieldMessages = Object.entries(error.fieldErrors)
      .map(([field, message]) => `${field}: ${message}`)
      .join("; ");
    return fieldMessages ? `${error.message}: ${fieldMessages}` : error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
