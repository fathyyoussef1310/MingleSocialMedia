// Structured JSON logger emitting machine-readable events with severity levels.
import { injectable } from "tsyringe";

// Syslog-compatible log severity levels.
export type LogLevel = "info" | "error" | "warn" | "debug";

// Safely serializes errors, objects, and primitives for JSON logging.
const serialize = (value: unknown): Record<string, unknown> => {
    if (value instanceof Error) {
        const err = value as any;
        return {
            name: err.name,
            message: err.message,
            statusCode: err.statusCode ?? err.response?.status,
            details: err.response?.data ?? err.ErrorMessage,
            stack: err.stack,
        };
    }
    if (value !== null && typeof value === "object") {
        return value as Record<string, unknown>;
    }
    return { data: value };
};

// Serializes objects to JSON while safely handling circular references.
const safeStringify = (obj: unknown): string => {
    const seen = new WeakSet();
    return JSON.stringify(obj, (key, val) => {
        if (typeof val === "object" && val !== null) {
            if (seen.has(val)) return "[Circular]";
            seen.add(val);
        }
        return val;
    });
};

// Singleton class providing standardized structured logging methods.
@injectable()
export class Logger {
    // Singleton Logger instance reference.
    private static instance: Logger;

    // Enforces the singleton instance pattern.
    constructor() {
        if (!Logger.instance) {
            Logger.instance = this;
        }
        return Logger.instance;
    }

    // Formats and emits a structured JSON log entry to standard output.
    public log(msg: string, level: LogLevel | string = "info", metaData?: unknown): void {
        const messageObj = {
            level,
            msg,
            ...serialize(metaData),
            timestamp: Date.now(),
        };

        // Output JSON log to standard output.
        console.log(safeStringify(messageObj));
    }

    // Emits an error-level log entry.
    public error(msg: string, metaData?: unknown): void {
        this.log(msg, "error", metaData);
    }

    // Emits an info-level log entry.
    public info(msg: string, metaData?: unknown): void {
        this.log(msg, "info", metaData);
    }

    // Emits a warning-level log entry.
    public warn(msg: string, metaData?: unknown): void {
        this.log(msg, "warn", metaData);
    }

    // Emits a debug-level log entry.
    public debug(msg: string, metaData?: unknown): void {
        this.log(msg, "debug", metaData);
    }
}

// Global singleton logger instance.
export const logger = new Logger();
export default logger;
