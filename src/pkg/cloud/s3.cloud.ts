import { ICloudProvider, PreSignedUrlResult } from "./cloud.interface";
import {
    S3Client,
    GetObjectCommand,
    PutObjectCommand,
    DeleteObjectCommand,
    HeadObjectCommand,
} from "@aws-sdk/client-s3";

import { Buffer } from "node:buffer";
import {getSignedUrl} from "@aws-sdk/s3-request-presigner";
import {toMins, toSeconds} from "../utils/time";

interface S3Config {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucketName: string;
}

export class S3CloudProvider implements ICloudProvider {

    private client: S3Client;
    private readonly bucketName: string;

    constructor(config: S3Config) {
        this.client = new S3Client({
            region: config.region,
            credentials: {
                accessKeyId: config.accessKeyId,
                secretAccessKey: config.secretAccessKey,
            },
            followRegionRedirects: true,
        });

        this.bucketName = config.bucketName;
    }

    async getFile(key: string): Promise<Buffer> {
        const command = new GetObjectCommand({
            Bucket: this.bucketName,
            Key: key,
        });
        const response = await this.client.send(command);
        if (!response.Body) {
            throw new Error("File not found");
        }
        const bytes = await response.Body.transformToByteArray();
        return Buffer.from(bytes);
    }
    async deleteFile(key: string): Promise<void> {
        const command = new DeleteObjectCommand({Bucket: this.bucketName, Key: key,});
        await this.client.send(command);
    }
    async uploadFile(file: Express.Multer.File, folderPath: string): Promise<string> {
        const sanitizedFileName = file.originalname.replace(/\s+/g, "_");
        const key = `${folderPath}/${Date.now()}-${sanitizedFileName}`;
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        });
        await this.client.send(command);
        return key;
    }
    
    async generatePreSignedUrl(file: Partial<Express.Multer.File>, folderPath: string): Promise<PreSignedUrlResult> {
        const key = `${folderPath}/${file.originalname}`;
        const command = new PutObjectCommand({
            Bucket: this.bucketName,
            Key: key,
            ContentType: file.mimetype,
        });

        const url = await getSignedUrl(this.client, command, {
            signableHeaders: new Set(["content-type"]),
            expiresIn: toSeconds(1, "minutes"),
        });
        return { url, key };
    }
}
