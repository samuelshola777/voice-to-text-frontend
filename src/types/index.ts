export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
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
