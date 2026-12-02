import fs from "node:fs";
import path from "node:path";
import { config } from "../config/env";
import { FirebaseProvider } from "../../pkg/Notifications/firebase";

const serviceAccountPath = path.resolve(
    process.cwd(),
    config.firebase.serviceAccountPath
);
const firebaseConfig = JSON.parse(fs.readFileSync(serviceAccountPath, "utf-8"));

export const firebaseProvider = new FirebaseProvider(firebaseConfig);