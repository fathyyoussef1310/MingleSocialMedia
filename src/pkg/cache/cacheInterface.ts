import {Result} from "ioredis";

export interface ICacheProvider {
    set(key: string, value: string, ttl: number): Promise<string | null>;

    get(key: string): Promise<string | null>;

    del(key: string): Promise<number>;

    sAdd(key: string, value: string):Promise<number>;

    sRem(key:string):Promise<number>;

    sIsMember(key:string , value:string):Promise<number>;

    sMembers(key:string):Promise<string[]>;
}
