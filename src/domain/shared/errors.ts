export type Result<T, E = AppError> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export function ok<T>(value: T): { ok: true; value: T } {
  return { ok: true, value };
}

export function err<E>(error: E): { ok: false; error: E } {
  return { ok: false, error };
}

export type AppErrorCode =
  | 'validation'
  | 'not-found'
  | 'active-session-conflict'
  | 'storage-quota'
  | 'import-version'
  | 'import-validation'
  | 'migration'
  | 'unknown';

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly details?: unknown;

  constructor(code: AppErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super('validation', message, details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super('not-found', message);
    this.name = 'NotFoundError';
  }
}

export class ActiveSessionConflictError extends AppError {
  constructor(message = 'An active cooking session already exists.') {
    super('active-session-conflict', message);
    this.name = 'ActiveSessionConflictError';
  }
}

export class StorageQuotaError extends AppError {
  constructor(message = 'Storage quota exceeded.') {
    super('storage-quota', message);
    this.name = 'StorageQuotaError';
  }
}

export class ImportVersionError extends AppError {
  constructor(message: string) {
    super('import-version', message);
    this.name = 'ImportVersionError';
  }
}

export class ImportValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super('import-validation', message, details);
    this.name = 'ImportValidationError';
  }
}

export class MigrationError extends AppError {
  constructor(message: string) {
    super('migration', message);
    this.name = 'MigrationError';
  }
}
