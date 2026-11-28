// Utility for signing JSON Web Tokens with user claims and expiration.

// JWT library import.
import jwt, { JwtPayload } from "jsonwebtoken";

// Application environment configuration.
import { config } from "../config/env";

// User domain interface.
import { IUser } from "../interface/UserInterface";

// Signs and returns a JWT token with user claims and 1-hour expiration.
export const generateToken = (payload: JwtPayload & Partial<IUser>): string => {
    // Sign token payload using HMAC SHA-256 with JWT secret.
    return jwt.sign(payload, config.jwt.secret, { expiresIn: "1h" });
};

export default generateToken;
