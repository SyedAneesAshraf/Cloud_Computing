/**
 * Core TypeScript interfaces and types for ChronoLeap
 */

// User related types
export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  role: UserRole;
  emailVerified: boolean;
  isActive: boolean;
  oauthProviders: Record<string, any>;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  notifications: NotificationSettings;
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  mentions: boolean;
  commits: boolean;
  collaboratorInvites: boolean;
}

export type UserRole = 'admin' | 'collaborator' | 'viewer';

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: Omit<User, 'passwordHash'>;
  accessToken: string;
  refreshToken: string;
}

// Project related types
export interface Project {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  settings: ProjectSettings;
  isPublic: boolean;
  isArchived: boolean;
  defaultBranch: string;
  createdAt: Date;
  updatedAt: Date;
  owner?: User;
  collaborators?: ProjectCollaborator[];
  branches?: Branch[];
}

export interface ProjectSettings {
  autoSave: boolean;
  maxFileSize: number;
  allowedFileTypes: string[];
  retentionDays: number;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  isPublic?: boolean;
  settings?: Partial<ProjectSettings>;
}

export interface ProjectCollaborator {
  id: string;
  projectId: string;
  userId: string;
  role: UserRole;
  invitedBy: string;
  invitedAt: Date;
  acceptedAt?: Date;
  user?: User;
}

// Version control types
export interface Branch {
  id: string;
  projectId: string;
  name: string;
  headCommitId?: string;
  createdBy: string;
  createdAt: Date;
  headCommit?: Commit;
  creator?: User;
}

export interface Commit {
  id: string;
  projectId: string;
  parentId?: string;
  branchId: string;
  hash: string;
  message: string;
  authorId: string;
  dataHash: string;
  dataS3Key: string;
  dataSize: number;
  rowCount: number;
  columnCount: number;
  metadata: CommitMetadata;
  transformations: Transformation[];
  createdAt: Date;
  author?: User;
  parent?: Commit;
  children?: Commit[];
}

export interface CommitMetadata {
  columns: ColumnInfo[];
  statistics: DataStatistics;
  previewRows: any[];
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date';
  nullable: boolean;
  unique: boolean;
  statistics?: ColumnStatistics;
}

export interface ColumnStatistics {
  min?: number | Date;
  max?: number | Date;
  mean?: number;
  median?: number;
  mode?: any;
  nullCount: number;
  uniqueCount: number;
}

export interface DataStatistics {
  totalRows: number;
  totalColumns: number;
  nullCells: number;
  duplicateRows: number;
  fileSize: number;
}

// Transformation types
export interface Transformation {
  id: string;
  commitId: string;
  type: TransformationType;
  parameters: TransformationParameters;
  appliedAt: Date;
  appliedBy: string;
}

export type TransformationType = 
  | 'filter' 
  | 'sort' 
  | 'add_column' 
  | 'remove_column' 
  | 'rename_column' 
  | 'transform_column';

export interface TransformationParameters {
  // Filter parameters
  column?: string;
  operator?: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains' | 'starts_with' | 'ends_with';
  value?: any;
  
  // Sort parameters
  columns?: Array<{ column: string; direction: 'asc' | 'desc' }>;
  
  // Column parameters
  columnName?: string;
  newColumnName?: string;
  expression?: string;
  dataType?: string;
  
  // Additional metadata
  [key: string]: any;
}

export interface CreateCommitRequest {
  branchId: string;
  message: string;
  transformations?: TransformationParameters[];
  parentId?: string;
}

// Data related types
export interface DataUploadRequest {
  projectId: string;
  branchId: string;
  fileName: string;
  file: Buffer;
  message: string;
}

export interface DataPreview {
  columns: ColumnInfo[];
  rows: any[];
  totalRows: number;
  hasMore: boolean;
}

export interface DataDiff {
  added: number;
  removed: number;
  modified: number;
  columnChanges: ColumnChange[];
  sampleChanges: RowChange[];
}

export interface ColumnChange {
  type: 'added' | 'removed' | 'renamed' | 'type_changed';
  oldName?: string;
  newName?: string;
  oldType?: string;
  newType?: string;
}

export interface RowChange {
  type: 'added' | 'removed' | 'modified';
  rowIndex: number;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
}

// Collaboration types
export interface Comment {
  id: string;
  commitId: string;
  parentId?: string;
  userId: string;
  content: string;
  position?: CommentPosition;
  isResolved: boolean;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
  replies?: Comment[];
}

export interface CommentPosition {
  row?: number;
  column?: string;
  startRow?: number;
  endRow?: number;
  startColumn?: string;
  endColumn?: string;
}

export interface CreateCommentRequest {
  commitId: string;
  content: string;
  position?: CommentPosition;
  parentId?: string;
}

// WebSocket types
export interface WebSocketMessage {
  type: string;
  payload: any;
  timestamp: Date;
  userId?: string;
  projectId?: string;
}

export interface UserPresence {
  userId: string;
  projectId: string;
  branchId: string;
  position?: {
    row: number;
    column: string;
  };
  lastSeen: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: ValidationError[];
  pagination?: PaginationInfo;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface QueryOptions {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, any>;
}

// Error types
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  public errors: ValidationError[];

  constructor(message: string, errors: ValidationError[] = []) {
    super(message, 400);
    this.errors = errors;
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string) {
    const message = id 
      ? `${resource} with id ${id} not found`
      : `${resource} not found`;
    super(message, 404);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403);
  }
}

// JWT types
export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  userId: string;
  sessionId: string;
  iat?: number;
  exp?: number;
}
