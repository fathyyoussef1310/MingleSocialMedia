declare module "jsonwebtoken" {
    interface payload {
        sub: string;
        email: string;
        role: string;
    }
}
