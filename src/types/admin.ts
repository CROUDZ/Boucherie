export interface User {
  id: string;
  email: string;
  app_metadata?: {
    roles?: string[];
  };
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}

export interface NetlifyIdentityConfig {
  container?: string;
}

export interface ContentField {
  key: string;
  value: string;
  type:
    | "text"
    | "textarea"
    | "image"
    | "rich-text"
    | "number"
    | "boolean"
    | "select";
  label: string;
  required?: boolean;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
  options?: string[]; // Pour les select
  placeholder?: string;
  description?: string;
}

export interface ContentFile {
  filename: string;
  fields: ContentField[];
  lastModified?: Date;
  version?: string;
  hasUnsavedChanges?: boolean;
}

export interface GitCommitRequest {
  message: string;
  files: {
    path: string;
    content: string;
  }[];
}

export interface AdminNotification {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message: string;
  timestamp: Date;
  autoClose?: boolean;
  duration?: number;
}

export interface AdminState {
  notifications: AdminNotification[];
  isLoading: boolean;
  isSaving: boolean;
  lastSaved: Date | null;
  hasUnsavedChanges: boolean;
  currentFile: string | null;
  previewMode: boolean;
  autoSave: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
}
