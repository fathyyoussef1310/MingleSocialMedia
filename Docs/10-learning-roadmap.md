# Chapter 10: Developer Learning Roadmap (Beginner to Advanced)

This roadmap is custom-tailored to the architectural complexity of this application. It takes you on a guided journey from the absolute fundamentals of backend development to advanced software architecture.

Each topic includes:
1. **Concept Explanation** in clear, simple terms.
2. **Where It Exists in This Codebase**.
3. **Why It Is Used**.
4. **Code Example** from the project.
5. **What to Learn Next**.
6. **A Hands-on Practical Exercise**.

---

## 🟢 Level 1: Project Fundamentals

### 1.1 Node.js Runtime & Event Loop
- **Concept**: Node.js executes JavaScript on the server using Google Chrome's V8 engine. It uses a single-threaded, non-blocking asynchronous event loop to handle thousands of concurrent network connections efficiently.
- **Where in Project**: `src/server.ts` (starts the HTTP server and event loop).
- **Why Used**: Provides high throughput for I/O-heavy operations (database queries, network requests).
- **Code Example**:
  ```typescript
  // src/server.ts
  server.listen(config.port, () => {
      console.log(`server working on port ${config.port}`);
  });
  ```
- **What to Learn Next**: The microtask queue (Promises) vs. macrotask queue (`setTimeout`, I/O).
- **Exercise**: Add a custom event listener in `src/server.ts` using `process.on('warning', ...)` to log memory or deprecation warnings.

---

### 1.2 TypeScript Fundamentals & Module Resolution
- **Concept**: TypeScript adds compile-time static types to JavaScript, catching errors before code ever runs in production. Modern Node uses ECMAScript Modules (`import`/`export`).
- **Where in Project**: `tsconfig.json`, `src/lib/interface/UserInterface.ts`.
- **Why Used**: Prevents runtime bugs, enables autocomplete, and self-documents code.
- **Code Example**:
  ```typescript
  // src/lib/interface/UserInterface.ts
  export interface IUser {
      userName: string;
      email: string;
      password?: string;
      isVerified?: boolean;
  }
  ```
- **What to Learn Next**: TypeScript Generics (`<T>`) and Utility Types (`Partial<T>`, `Omit<T, K>`).
- **Exercise**: Create a new interface `IComment` in `src/lib/interface/` with fields `content`, `authorId`, `postId`, and `createdAt`.

---

### 1.3 Express.js Pipeline & Middlewares
- **Concept**: Express processes HTTP requests through a linear pipeline of middleware functions: `(req, res, next) => void`. Each middleware can inspect or modify the request and either call `next()` or terminate the response.
- **Where in Project**: `src/app.ts` (`express.json()`), `src/lib/auth/authGuard.ts`.
- **Why Used**: Modularizes request processing (body parsing, authentication, rate-limiting, error handling).
- **Code Example**:
  ```typescript
  // src/pkg/correlation/correlationId.ts
  export function correlationId(req: Request, res: Response, next: NextFunction): void {
      const id = crypto.randomUUID();
      req.correlationId = id;
      res.setHeader("X-Correlation-ID", id);
      next();
  }
  ```
- **What to Learn Next**: Express error middleware with 4 arguments: `(err, req, res, next)`.
- **Exercise**: Mount `correlationId` in `src/app.ts` so every HTTP response includes the `X-Correlation-ID` header.

---

## 🟡 Level 2: Application Architecture

### 2.1 Layered Architecture & Separation of Concerns
- **Concept**: Dividing the system into horizontal layers (Controller -> Service -> Repository -> Model) where each layer has a single, isolated responsibility.
- **Where in Project**: `src/app/auth/controller/`, `service/`, `repository/`.
- **Why Used**: High maintainability; swapping the database or switching from Express to Fastify does not affect business logic.
- **What to Learn Next**: Hexagonal / Ports & Adapters Architecture.
- **Exercise**: Trace how `verifyAccount` travels from `route.ts` to `auth.controller.ts` to `auth.service.ts` to `user.repository.ts`.

---

### 2.2 Dependency Injection & Testability
- **Concept**: Providing a class with its required dependencies via its constructor rather than having the class instantiate them internally.
- **Where in Project**: `src/app/auth/service/auth.service.ts`.
- **Why Used**: Allows injecting mock objects during unit testing without touching production databases.
- **Code Example**:
  ```typescript
  constructor(
      private readonly userRepository: UserRepository = defaultUserRepo,
      private readonly mailProvider: MailProvider = mailJetProvider
  ) {}
  ```
- **What to Learn Next**: Inversion of Control (IoC) containers (TSyringe, InversifyJS).
- **Exercise**: Write a mock repository implementing `createUser` using an in-memory JavaScript array.

---

## 🟠 Level 3: Database & Cache Mastery

### 3.1 Mongoose Schemas, Models & TTL Indexes
- **Concept**: Mongoose manages schema validation, type casting, and indexes on top of MongoDB collections.
- **Where in Project**: `src/lib/models/user.model.ts`, `src/lib/models/otp.model.ts`.
- **Why Used**: Enforces data integrity in a schemaless NoSQL database.
- **Code Example**:
  ```typescript
  // src/lib/models/otp.model.ts
  expiredAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index
  }
  ```
- **What to Learn Next**: MongoDB Compound Indexes, Projection, and Aggregation Pipelines (`$lookup`, `$match`, `$group`).
- **Exercise**: Create a unique compound index on `src/lib/models/post.model.ts` preventing the same user from creating two posts with the exact same title.

---

### 3.2 Redis In-Memory Storage & Cache Patterns
- **Concept**: Redis stores key-value pairs in RAM with nanosecond/microsecond response times, supporting automatic key expiration (`TTL`).
- **Where in Project**: `src/pkg/cache/redis.ts`, `src/lib/cache/withCache.ts`.
- **Why Used**: Offloads read pressure from MongoDB and enables instantaneous rate-limiting counters.
- **What to Learn Next**: Redis Data Structures (Hashes, Sets, Sorted Sets for leaderboards, Pub/Sub for chat).
- **Exercise**: Implement a Redis key that tracks the total number of registered users using Redis `INCR total_registered_users`.

---

## 🔴 Level 4: Authentication & Security

### 4.1 Cryptographic Password Hashing (Bcrypt)
- **Concept**: Passwords must never be stored in plaintext. Bcrypt uses a slow one-way hashing algorithm with random salts and configurable cost factors (work factors) to resist brute-force attacks and rainbow table lookups.
- **Where in Project**: `src/lib/utils/hashPas.ts`.
- **Code Example**:
  ```typescript
  export async function hashPassword(password: string): Promise<string> {
      return await bcrypt.hash(password, 10);
  }
  ```
- **What to Learn Next**: Argon2id (the modern successor to bcrypt) and timing-attack prevention.
- **Exercise**: Write a test verifying that hashing the exact same password twice produces two completely different hash strings (due to unique salts).

---

### 4.2 JSON Web Tokens (JWT) & Refresh Token Rotation
- **Concept**: A stateless, cryptographically signed token containing user claims. Refresh token rotation ensures that every time a refresh token is used, it is destroyed and replaced with a new one. If a revoked token is used, the whole token family is invalidated.
- **Where in Project**: `src/app/auth/service/token.service.ts`, `src/app/auth/service/auth.service.ts` (`refreshSession`).
- **What to Learn Next**: Storing refresh tokens in `HttpOnly`, `Secure`, `SameSite=Strict` cookies to prevent Cross-Site Scripting (XSS) theft.
- **Exercise**: Add an endpoint `POST /api/auth/logout` that revokes the user's refresh token family in the database.

---

## 🟣 Level 5: Advanced Software Engineering

### 5.1 SOLID Principles in TypeScript
- **Concept**: Five core principles of object-oriented design that promote maintainability, extensibility, and robustness.
- **Where in Project**: `src/app/abstract.ts` (OCP), `src/pkg/email/mailInterface.ts` (DIP & LSP).
- **What to Learn Next**: Design patterns: Observer, Decorator, Builder, Strategy.
- **Exercise**: Implement a new `ConsoleMailProvider` implementing `MailProvider` that prints emails to `console.log` during local development without needing Mailjet credentials.

---

### 5.2 Schema Validation with Zod
- **Concept**: Validating untrusted client input at the HTTP boundary before it reaches business services.
- **Where in Project**: `src/lib/validation/validation.ts`.
- **What to Learn Next**: Automatic OpenAPI / Swagger documentation generation from Zod schemas.
- **Exercise**: Create a Zod schema validating that user passwords contain at least one uppercase letter, one lowercase letter, and one number.

