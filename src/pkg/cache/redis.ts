import Redis, {Result} from "ioredis";
import { ICacheProvider } from "./cacheInterface";
import * as console from "node:console";
export class RedisCacheProvider implements ICacheProvider {
    client: Redis;
    constructor(config: { host: string; port: string | number; user?: any; password?: any }) {
        this.client = new Redis({
            host: config.host,
            port: typeof config.port === "string" ? parseInt(config.port, 10) : config.port,
            password: config.password || undefined,
            lazyConnect: true,
            maxRetriesPerRequest: 3,
        });
        this.client.connect().catch((err: Error) => {
            console.error("[RedisCacheProvider] Connection error:", err);
        });
        this.client.on("error", (err: Error) => {
            console.error("[RedisCacheProvider] Runtime error:", err);
        });
    }
    set(key: string, value: string, ttl: number): Promise<string | null> {
        return this.client.set(key, value, "EX", ttl);
    }
    get(key: string): Promise<string | null> {
        return this.client.get(key);
    }
    del(key: string): Promise<number> {
        return this.client.del(key);
    }

    sAdd(key: string, value: string): Result<number, { type: "default"; mapping: "resp2" }> {
        return this.client.sadd(key , value);
    }

    sIsMember(key: string , value:string): Promise<number> {
        return this.client.sismember(key , value ) ;
    }

    sRem(key: string): Promise<number> {
        return this.client.srem(key);
    }

    sMembers(key: string): Promise<string[]> {
        return this.client.smembers(key);
    }
}

export default RedisCacheProvider;
