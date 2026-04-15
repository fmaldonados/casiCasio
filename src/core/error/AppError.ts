export type AppErrorCode =
  | 'ALARM_PERSISTENCE_FAILED'
  | 'ALARM_SCHEDULING_FAILED'
  | 'APP_INITIALIZATION_FAILED'
  | 'UNKNOWN_ERROR';

type AppErrorOptions = {
  cause?: unknown;
  context?: Record<string, unknown>;
};

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly context?: Record<string, unknown>;

  constructor(code: AppErrorCode, message: string, options?: AppErrorOptions) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.context = options?.context;

    if (options?.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

export function normalizeUnknownError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError('UNKNOWN_ERROR', error.message, { cause: error });
  }

  return new AppError('UNKNOWN_ERROR', 'Ocurrio un error no controlado.', {
    cause: error,
  });
}
