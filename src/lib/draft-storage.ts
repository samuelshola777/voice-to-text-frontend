export interface GuestDraft {
  id: string;
  title: string;
  transcript: string;
  language: string;
  updatedAt: number;
}

const STORAGE_KEY = "voxnote_guest_drafts";

export function getGuestDrafts(): GuestDraft[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as GuestDraft[]) : [];
  } catch {
    return [];
  }
}

export function saveGuestDraft(payload: {
  id?: string;
  title: string;
  transcript: string;
  language: string;
}): GuestDraft | null {
  if (typeof window === "undefined") return null;
  if (!payload.title.trim() && !payload.transcript.trim()) return null;

  try {
    const drafts = getGuestDrafts();
    const id = payload.id || `draft_${Date.now()}`;
    const existingIndex = drafts.findIndex((d) => d.id === id);

    const updatedDraft: GuestDraft = {
      id,
      title: payload.title,
      transcript: payload.transcript,
      language: payload.language,
      updatedAt: Date.now(),
    };

    if (existingIndex >= 0) {
      drafts[existingIndex] = updatedDraft;
    } else {
      drafts.unshift(updatedDraft);
    }

    // Keep max 10 drafts
    const trimmedDrafts = drafts.slice(0, 10);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedDrafts));
    return updatedDraft;
  } catch {
    return null;
  }
}

export function deleteGuestDraft(id: string): void {
  if (typeof window === "undefined") return;
  try {
    const drafts = getGuestDrafts().filter((d) => d.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  } catch {
    // ignore
  }
}
