export interface User {
  id: string;
  email: string;
  app_metadata?: {
    roles?: string[];
  };
}

export interface NetlifyIdentityConfig {
  container?: string;
}

export interface ContentField {
  key: string;
  value: string;
  type: 'text' | 'textarea' | 'image';
  label: string;
}

export interface ContentFile {
  filename: string;
  fields: ContentField[];
}

export interface GitCommitRequest {
  message: string;
  files: {
    path: string;
    content: string;
  }[];
}
