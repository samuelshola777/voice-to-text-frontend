export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  role?: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: User;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  audioUrl: string;
  originalFilename: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileUploadResponse {
  id: string;
  fileUrl: string;
  publicId: string;
  originalFileName: string;
  format: string;
  resourceType: string;
  contentType: string | null;
  fileSizeBytes: number;
  category: "AUDIO";
  usageType: "VOICE_NOTE";
  transcript?: string;
}

export interface CreateNotePayload {
  title: string;
  audioFileId?: string;
  content: string;
}

export interface HealthResponse {
  status: "UP" | string;
  timestamp: string;
}

export interface KeepAliveResponse extends HealthResponse {
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

export interface AdminStats {
  totalUsers: number;
  totalNotes: number;
  totalFiles: number;
  totalStorageBytes: number;
}

export interface AdminUserItem {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  noteCount: number;
}

export interface AdminNoteItem {
  id: string;
  title: string;
  content: string;
  audioUrl: string;
  originalFilename: string;
  createdAt: string;
  userId: string;
  ownerUsername: string;
  ownerEmail: string;
}

export interface FeedbackItem {
  id: string;
  userId?: string;
  username: string;
  userEmail: string;
  type: "REVIEW" | "COMPLAINT" | "FEATURE_REQUEST";
  rating: number;
  subject: string;
  message: string;
  status: "NEW" | "REVIEWED" | "RESOLVED";
  createdAt: string;
}

export interface FeedbackStats {
  totalFeedback: number;
  totalReviews: number;
  totalComplaints: number;
  pendingAction: number;
  averageRating: number;
}

export interface CreateFeedbackPayload {
  type: "REVIEW" | "COMPLAINT" | "FEATURE_REQUEST";
  rating?: number;
  subject: string;
  message: string;
  guestName?: string;
  guestEmail?: string;
}
