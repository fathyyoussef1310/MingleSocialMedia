import multer from "multer";
import { RequestHandler } from "express";

export const multerCloud = ({ type }: { type: string }): RequestHandler => {
    const upload = multer({
        storage: multer.diskStorage({
            destination: "./uploads",
            filename: (req, file, cb) => {
                cb(null, `${Date.now()}-${file.originalname}`);
            },
        }),
    });

    return upload.single(type);
};