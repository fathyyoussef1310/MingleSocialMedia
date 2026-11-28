// Custom operational error class with HTTP status codes for handled business exceptions.

export class AppError extends Error {
    // Indicates whether this error is an operational, client-safe error.
    public isOperational?: boolean;

    // Creates an AppError with a human-readable message and HTTP status code.
    constructor(message: string, public statusCode: number) {
        // Initialize base Error class.
        super(message);

        // Set error name to match class name.
        this.name = "AppError";

        // Mark as operational error.
        this.isOperational = true;

        // Capture clean stack trace excluding constructor.
        Error.captureStackTrace(this, this.constructor);
    }
}
