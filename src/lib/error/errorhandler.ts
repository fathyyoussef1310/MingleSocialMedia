
import { ErrorRequestHandler } from "express";

import { AppError } from "./AppError";

export const globalErrorHandler: ErrorRequestHandler = (
    err: AppError | any,
    _req,
    res,
    _next
) => {
    const statusCode = err.statusCode || 500;

    if (err.isOperational) {
        res.status(statusCode).json({
            status: "error",
            statusCode,
            success: false,
            message: err.message,
        });
        return;
    }

    // Hide internal error details for unexpected non-operational errors.
    const message = err.message || "Internal Server Error";
    res.status(statusCode).json({
        status: "error",
        statusCode,
        success: false,
        message,
    });
};
