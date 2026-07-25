import { inspect } from "node:util";

import env from "./env.js";

type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";

type LogMeta = Record<string, unknown>;

export interface OperationLogParams {
  requestId?: string;
  entity: string;
  operation: string;
  durationMs?: number;
  meta?: LogMeta;
}

class Logger {
  private format(level: LogLevel, message: string, meta?: LogMeta): string {
    const base = `[${new Date().toISOString()}] [${level}] ${message}`;

    if (!meta || Object.keys(meta).length === 0) {
      return base;
    }

    return `${base} ${JSON.stringify(meta)}`;
  }

  info(message: string, meta?: LogMeta): void {
    console.log(this.format("INFO", message, meta));
  }

  warn(message: string, meta?: LogMeta): void {
    console.warn(this.format("WARN", message, meta));
  }

  error(message: string, error?: unknown, meta?: LogMeta): void {
    console.error(this.format("ERROR", message, meta));

    if (error) {
      console.error(
        inspect(error, {
          depth: null,
          colors: env.NODE_ENV === "development"
        })
      );
    }
  }

  debug(message: string, payload?: unknown): void {
    if (env.NODE_ENV !== "development") {
      return;
    }

    console.debug(this.format("DEBUG", message));

    if (payload !== undefined) {
      console.debug(
        inspect(payload, {
          depth: null,
          colors: true
        })
      );
    }
  }

  /**
   * Structured operation log — used by services/controllers to record
   * requestId, entity, operation name, and execution time for every
   * business operation, per the project's logging standard.
   */
  operation(params: OperationLogParams): void {
    const { requestId, entity, operation, durationMs, meta } = params;

    this.info(`${entity}.${operation}`, {
      requestId,
      entity,
      operation,
      durationMs,
      ...meta
    });
  }
}

const logger = new Logger();

export default logger;
