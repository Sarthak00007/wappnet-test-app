export enum Role {
  USER = 'user',
  ADMIN = 'admin',
  MANAGER = 'manager',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  status: 'todo' | 'in-progress' | 'done';
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  user: User;
}

export interface RegisterResponse {
  accessToken: string;
  refreshToken?: string;
  user: User;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  parentId: string | null;
  user: User;
  parent?: TaskComment | null;
  replies?: TaskComment[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export enum ActivityType {
  CREATED = 'created',
  UPDATED = 'updated',
  DELETED = 'deleted',
  STATUS_CHANGED = 'status_changed',
  ASSIGNED = 'assigned',
  UNASSIGNED = 'unassigned',
  COMMENT_ADDED = 'comment_added',
  ATTACHMENT_ADDED = 'attachment_added',
  ATTACHMENT_REMOVED = 'attachment_removed',
}

export interface TaskActivity {
  id: string;
  taskId: string;
  userId: string;
  type: ActivityType;
  metadata: Record<string, any> | null;
  user: User;
  createdAt: string;
}

export interface TaskAttachment {
  id: string;
  taskId: string;
  userId: string;
  filename: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl: string | null;
  user: User;
  createdAt: string;
  deletedAt?: string | null;
}

