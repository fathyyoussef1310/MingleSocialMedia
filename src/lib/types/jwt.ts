// Module augmentation extending jsonwebtoken types with application claims.

// Augment external jsonwebtoken library types.
declare module "jsonwebtoken" {
    // Custom JWT payload containing standard claims.
    interface payload {
        // User ID claim.
        sub: string;

        // User email claim.
        email: string;

        // User authorization role claim.
        role: string;
    }
}
