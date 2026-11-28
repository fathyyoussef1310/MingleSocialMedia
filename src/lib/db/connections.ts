import mongoose from "mongoose";
import dns from "node:dns";
import { config } from "../config/env";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB(): Promise<void> {
    await mongoose.connect(config.db.url, {
        serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connected");
}