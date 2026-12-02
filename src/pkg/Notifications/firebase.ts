
import INotificationProvider from "./mailInterface";
import { initializeApp, getApp, getApps, App, cert, ServiceAccount } from "firebase-admin";
import { getMessaging, Message } from "firebase-admin/messaging";

export class FirebaseProvider implements INotificationProvider {
    private readonly client: App;

    constructor(firebaseConfig: ServiceAccount) {
        this.client =  initializeApp({
                credential: cert(firebaseConfig),
            });
    }
    async sendEmail(email: string, title: string, body: string): Promise<void> {
        const message: Message = {
            token: email,
            notification: {
                title,
                body,
            },
        };
        await getMessaging(this.client).send(message);
    }
}