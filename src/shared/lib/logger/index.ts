import type { Logger, LogLevel, LogSink } from './types';

let sink: LogSink | null = null;

function emit(level: LogLevel, message: string, meta?: unknown): void {
  if (sink) {
    try {
      sink(level, message, meta);
    } catch (error) {
      console.error('logger sink failed', error);
    }
  }
}

/**
 * App-wide telemetry entry point. Silent by default so the library never
 * pollutes a host application's console; hosts attach a sink via `setSink`.
 */
export const logger: Logger = {
  debug: (message, meta) => emit('debug', message, meta),
  info: (message, meta) => emit('info', message, meta),
  warn: (message, meta) => emit('warn', message, meta),
  error: (message, meta) => emit('error', message, meta),
  setSink: (next) => {
    sink = next;
  },
};

export type { Logger, LogLevel, LogSink } from './types';
