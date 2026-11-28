# Chapter 6: Database, Mongoose & Redis Caching

This chapter explains the persistence and caching architecture of the application, covering MongoDB data modeling, generic repository patterns, Mongoose indexes, and Redis caching.

---

## 1. Database Architecture & Data Communication Flow

```mermaid
graph TD
    subgraph Service_Layer ["Service Layer"]
        AuthService["AuthServices"]
    end

    subgraph Repository_Layer ["Repository Layer (Decoupling Tier)"]
        UserRepo["UserRepository"] --> AbstractRepo["AbstractRepository<T>"]
        OtpRepo["OtpRepository"]
        RefreshRepo["RefreshTokenRepository"]
        PostRepo["PostRepository"] --> AbstractRepo
    end

    subgraph Mongoose_ODM ["Mongoose ODM Layer"]
        UserModel["User Model"]
        OtpModel["Otp Model (TTL Index)"]
        RefreshModel["RefreshToken Model (Family Index)"]
        PostModel["Post Model"]
    end

    subgraph Physical_Storage ["Physical Storage Engines"]
        MongoDB[("MongoDB Database")]
        RedisCache[("Redis In-Memory Engine")]
    end

    AuthService --> UserRepo
    AuthService --> OtpRepo
    AuthService --> RefreshRepo
    AuthService -->|Direct Key-Value Ops| RedisCache

    UserRepo --> UserModel
    OtpRepo --> OtpModel
    RefreshRepo --> RefreshModel
    PostRepo --> PostModel

    UserModel --> MongoDB
    OtpModel --> MongoDB
    RefreshModel --> MongoDB
    PostModel --> MongoDB
```

---

## 2. MongoDB & Mongoose Schemas

### 1. The User Entity (`src/lib/models/user.model.ts`)
The `User` schema models platform accounts:

```typescript
const schema = new Schema<IUser>(
    {
        userName: { type: String, required: true, trim: true },
        email: { 
            type: String, 
            required: true, 
            maxLength: 100, 
            minLength: 5, 
            trim: true, 
            toLowerCase: true, 
            unique: true // Unique index prevents duplicate accounts
        },
        password: {
            type: String,
            required: function (this: IUser): boolean {
                // Password is required only for local logins; Google OAuth users don't have passwords
                return this.provider === Provider.LOCAL || !this.provider;
            },
            maxLength: 100,
            minLength: 6,
            trim: true,
        },
        phoneNumber: { type: String, trim: true },
        provider: { type: Number, default: Provider.LOCAL, enum: Provider },
        gender: { type: String, enum: Gender },
        isVerified: { type: Boolean, default: false },
        isDeleted: { type: Boolean, default: false },
        twoStepVerification: { type: Boolean, default: false },
        role: { type: String, default: "user" },
    },
    { timestamps: true }
);
```

#### Key Schema Decisions:
- **Conditional Password Requirement**: `required: function(this) { return this.provider === Provider.LOCAL; }`. Users signing up with Google OAuth2 do not supply a password.
- **Normalized Email**: `toLowerCase: true` guarantees case-insensitive email uniqueness.
- **Unique B-Tree Index**: `unique: true` on `email` instructs MongoDB to maintain a unique index, preventing race conditions during concurrent registrations.

---

### 2. The OTP Entity with Automatic TTL Expiration (`src/lib/models/otp.model.ts`)

```typescript
const otpSchema = new Schema<IOtp>(
    {
        code: { type: String, required: true },
        email: { type: String, required: true, trim: true },
        isDone: { type: Boolean, default: false },
        expiredAt: {
            type: Date,
            required: true,
            index: { expires: 0 }, // TTL Index: MongoDB automatically deletes document when expiredAt arrives
        },
    },
    { timestamps: true }
);
```

#### The Power of MongoDB TTL (Time-To-Live) Indexes:
- `index: { expires: 0 }` tells MongoDB's background thread to compare `expiredAt` with the current system clock.
- When `Date.now() >= expiredAt`, MongoDB's background reaper automatically deletes the document.
- **Benefit**: No scheduled cron jobs or manual delete scripts are needed to purge old OTP records from the database.

---

### 3. The Refresh Token Entity (`src/lib/models/refreshToken.model.ts`)

```typescript
const refreshTokenSchema = new Schema<IRefreshToken>(
    {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        tokenHash: { type: String, required: true, unique: true },
        family: { type: String, required: true, index: true },
        expiresAt: { type: Date, required: true },
        revokedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
```

#### Schema Highlights:
- **`tokenHash`**: Refresh tokens are stored as cryptographic SHA-256 hashes, not plaintext tokens. If the database is compromised, attackers cannot forge or use the tokens.
- **`family`**: A unique UUID grouping all rotated tokens belonging to a single continuous login session.
- **`revokedAt`**: Nullable timestamp. If not null, any attempt to use the token is flagged as a theft replay attempt.

---

### 4. The Post Entity (`src/lib/models/post.model.ts`)
Models user-generated posts:
- Fields: `title`, `content`, `userId` (referencing `User`), `commentsCount`, `reactionsCount`, `allowComments`.

---

## 3. The Generic Repository Pattern (`AbstractRepository<T>`)

Instead of writing repetitive Mongoose queries in every repository, `src/app/abstract.ts` defines a reusable generic foundation:

```typescript
export abstract class AbstractRepository<T> {
    constructor(protected readonly model: Model<T>) {}

    async createUser(user: Partial<T> | T) {
        return this.model.create(user as any);
    }

    async updateUser(filter: any, newData: any, options?: any) {
        return this.model.findOneAndUpdate(filter, newData, options);
    }

    async deleteUser(filter: any) {
        return this.model.deleteOne(filter);
    }

    async readOne(filter: any) {
        return this.model.findOne(filter);
    }
}
```

### Concrete Implementation: `UserRepository`
`src/app/user/repository/user.repository.ts` inherits all generic methods from `AbstractRepository<IUser>` and adds domain-specific queries:

```typescript
export class UserRepository extends AbstractRepository<IUser> {
    constructor() {
        super(User);
    }

    async findByEmail(email: string): Promise<userDocument | null> {
        return User.findOne({ email });
    }

    async checkUserByEmail(email: string): Promise<userDocument | null> {
        return User.findOne({ email }).select("+password");
    }

    async updateUserByEmail(email: string, updateData: any): Promise<userDocument | null> {
        return User.findOneAndUpdate({ email }, updateData, { new: true });
    }

    async findUserById(id: string | Types.ObjectId): Promise<userDocument | null> {
        return User.findById(id);
    }
}
```

---

## 4. Redis Integration & Caching Patterns

The application uses Redis via the `ioredis` library for ultra-fast, in-memory operations.

### 1. Interface Decoupling (`src/pkg/cache/cacheInterface.ts`)
```typescript
export interface ICacheProvider {
    set(key: string, value: string, ttl: number): Promise<string | null>;
    get(key: string): Promise<string | null>;
    del(key: string): Promise<number>;
}
```

### 2. Concrete Implementation (`src/pkg/cache/redis.ts`)
- Manages connection lifecycle with connection error listeners (`client.on("error", ...)`).
- Wraps Redis string commands with expiration (`SET key value EX ttl`).

### 3. Caching Use Cases in the Codebase

| Use Case | Redis Key Pattern | TTL | Purpose |
| :--- | :--- | :--- | :--- |
| **OTP Storage** | `OTP:<email>` | 300s (5 mins) | Provides instant OTP retrieval without hitting the database. |
| **Login Attempt Counter**| `login_tries:<email>` | 900s (15 mins)| Increments consecutive password failures for brute-force defense. |
| **Account Ban Flag** | `login_banned:<email>` | 900s (15 mins)| Rejects login attempts with HTTP 429 when failed attempts reach 5. |
| **HTTP Response Caching**| `<METHOD>:<URL>` | 3600s (1 hour)| Intercepts responses via `withCache.ts`, serving cached JSON and setting `X-Cache: HIT`. |

### 4. HTTP Route Caching Middleware (`src/lib/cache/withCache.ts`)
`withCache(ttl)` acts as an Express response interceptor:
```typescript
export function withCache(ttl = 3600) {
    return async (req: Request, res: Response, next: NextFunction) => {
        let key = `${req.method}:${req.originalUrl}`;
        const cached = await cacheProvider.get(key);
        if (cached) {
            res.setHeader("X-Cache", "HIT");
            return res.status(200).json(JSON.parse(cached));
        }

        const originalJson = res.json.bind(res);
        res.json = (body) => {
            if (res.statusCode >= 200 && res.statusCode < 300) {
                res.setHeader("X-Cache", "MISS");
                cacheProvider.set(key, JSON.stringify(body), ttl).catch(console.error);
            }
            return originalJson(body);
        };
        next();
    };
}
```
- If cached data exists in Redis, it immediately terminates the request and returns the JSON with header `X-Cache: HIT`.
- If missing, it overrides `res.json`, caches the output asynchronously upon a successful response, sets `X-Cache: MISS`, and calls `next()`.

