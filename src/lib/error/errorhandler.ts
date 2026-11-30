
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

    const message = err.message || "Internal Server Error";
    res.status(statusCode).json({
        status: "error",
        statusCode,
        success: false,
        message,
    });
};
