export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levelWeight: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function resolveLogLevel(): LogLevel {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
  const nodeEnv = String(env?.NODE_ENV ?? '').toLowerCase();

  if (!env?.EXPO_PUBLIC_LOG_LEVEL && nodeEnv === 'test') {
    return 'error';
  }

  const raw = String(env?.EXPO_PUBLIC_LOG_LEVEL ?? 'debug').toLowerCase();

  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error') {
    return raw;
  }

  return 'debug';
}

const activeLevel = resolveLogLevel();

function shouldLog(level: LogLevel): boolean {
  return levelWeight[level] >= levelWeight[activeLevel];
}

function emit(level: LogLevel, event: string, context?: Record<string, unknown>): void {
  if (!shouldLog(level)) {
    return;
  }

  const payload = {
    ts: new Date().toISOString(),
    level,
    event,
    ...(context ?? {}),
  };

  if (level === 'debug') {
    console.debug(payload);
    return;
  }

  if (level === 'info') {
    console.info(payload);
    return;
  }

  if (level === 'warn') {
    console.warn(payload);
    return;
  }

  console.error(payload);
}

export const logger = {
  debug(event: string, context?: Record<string, unknown>): void {
    emit('debug', event, context);
  },
  info(event: string, context?: Record<string, unknown>): void {
    emit('info', event, context);
  },
  warn(event: string, context?: Record<string, unknown>): void {
    emit('warn', event, context);
  },
  error(event: string, context?: Record<string, unknown>): void {
    emit('error', event, context);
  },
};
