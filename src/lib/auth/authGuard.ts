import jwt from "jsonwebtoken"
import {Request,Response,NextFunction,RequestHandler} from "express";
import {AppError} from "../error/AppError";
import {config} from "../config/env";

interface JwtPayload{
    sub:string,
    email:string,
    role:string,
}
const authGuard: RequestHandler = (req, res, next) => {
    try {
        const token = (req as any).cookies?.access_token || req.headers.authorization?.split(" ")[1];
        if (!token) {
            throw new AppError("Access token is missing", 401);
        }
        req.user = jwt.verify(token, config.jwt.accessSecret) as JwtPayload;
        next();
    } catch (error) {
        next(error);
    }
};

export default authGuard;
