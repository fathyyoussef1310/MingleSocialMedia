import 'reflect-metadata';
import express from "express";
import { router } from "./routes";
import { globalErrorHandler } from "./lib/error/errorhandler";
import cors from "cors"
export function createApp() {
    const app = express();
    app.use(express.json());
    app.post('/' , (req , res , next)=>{
        console.log(req.body)
    })
    app.use(cors({origin:'*'}))
    app.use('/api', router);
    app.use(globalErrorHandler);
    return app;
}
