export interface PreSignedUrlResult {
    url: string;
    key: string;
}

export interface ICloudProvider{
    uploadFile(file: Express.Multer.File, path: string): Promise<string>;
    deleteFile(key:string):Promise<void>;
    getFile(key:string):Promise<Buffer>;
    generatePreSignedUrl(file : Partial<Express.Multer.File>, path: string):Promise<PreSignedUrlResult>;
}