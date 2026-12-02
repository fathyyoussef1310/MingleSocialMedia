import {injectable} from "tsyringe";

export interface INotificationProvider {

    sendEmail(email: string, subject: string, html: string): Promise<void>;
}

export default INotificationProvider;
