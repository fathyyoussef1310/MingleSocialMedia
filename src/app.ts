import 'reflect-metadata';
import express from "express";
import { router } from "./routes";
import { globalErrorHandler } from "./lib/error/errorhandler";

export function createApp() {
    const app = express();
    app.use(express.json());
    app.use('/api', router);
    app.use(globalErrorHandler);
    return app;
}
