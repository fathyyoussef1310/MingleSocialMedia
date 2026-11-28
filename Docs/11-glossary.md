# Chapter 11: Backend & Architectural Glossary

This glossary defines the technical terms, acronyms, and design concepts used throughout the **Social Media App** codebase.

---

### A
- **Abstract Class (`abstract.ts`)**: A blueprint class that cannot be instantiated on its own with `new`. It defines common methods and properties that child subclasses must inherit or implement (e.g. `AbstractRepository<T>`).
- **Access Token**: A short-lived, cryptographically signed token (typically a JWT) carried by the client in the `Authorization: Bearer <token>` header to authenticate requests to protected API endpoints.
- **`AppError`**: A custom application error subclassing JavaScript's native `Error` class, augmented with an HTTP status code (`statusCode`) and an `isOperational = true` flag.

---

### B
- **Bcrypt**: A password-hashing mathematical function based on the Blowfish cipher. It incorporates a salt to protect against rainbow table attacks and an adjustable work factor (rounds) to resist brute-force hardware cracking.
- **Bearer Token**: A security token format where the bearer (the possessor of the token) is granted access. Defined by the OAuth 2.0 Authorization Framework (RFC 6750).
- **Brute-Force Attack**: A trial-and-error method used by attackers to guess login credentials or OTPs by systematically attempting thousands of combinations. Mitigated in our app via Redis-backed rate-limiting counters.

---

### C
- **Clean Architecture**: A software architecture design philosophy proposed by Robert C. Martin ("Uncle Bob") that emphasizes the separation of business rules from UI frameworks, databases, and external tools.
- **Controller**: A class or function in the presentation layer responsible for parsing incoming HTTP requests (`req`), delegating business tasks to a service, and serializing the result into an HTTP response (`res`).
- **Correlation ID (`correlationId.ts`)**: A unique identifier (UUID) assigned to an incoming HTTP request and passed through logs and microservice calls to track the full lifecycle of that specific operation across the system.

---

### D
- **Dependency Injection (DI)**: A software design pattern where an object receives its dependencies from the outside (typically via constructor arguments) rather than creating them internally with `new`.
- **Dependency Inversion Principle (DIP)**: The "D" in SOLID. High-level modules should not depend on low-level modules; both should depend on abstractions (interfaces). For example, `AuthServices` depends on the `ICacheProvider` interface, not directly on the concrete `RedisCacheProvider` class.
- **DTO (Data Transfer Object)**: An object or TypeScript interface (`src/app/auth/dto/dto.ts`) that defines the exact shape of data sent over the network between client and server, preventing unauthorized or unexpected properties from entering the system.

---

### E
- **ESNext / NodeNext**: The modern ECMAScript standard and module resolution mode in TypeScript that natively supports standard `import`/`export` syntax and aligns with Node.js's native ESM rules.
- **Express Middleware**: A function with the signature `(req, res, next) => void` that sits in the Express pipeline between receiving an HTTP request and returning a response.

---

### G
- **Graceful Shutdown**: The process of cleanly terminating a server application by intercepting operating system signals (`SIGINT`, `SIGTERM`), finishing active in-flight requests, closing open database/cache sockets, and exiting cleanly without dropping active user connections.

---

### H
- **HMAC (Hash-based Message Authentication Code)**: A cryptographic authentication mechanism using a secret key and a hash function (like SHA-256) to verify both the data integrity and authenticity of a message (e.g. in JWT signatures).
- **`HydratedDocument<T>`**: A Mongoose TypeScript type representing an active MongoDB document loaded into memory, complete with all Mongoose document instance methods (`save()`, `populate()`, `isModified()`).

---

### I
- **Idempotency**: An operation property where making the exact same request multiple times produces the exact same server state as making it once (e.g., deleting a resource or setting a user's verification flag to `true`).
- **Interface**: A TypeScript structure that defines a contract for the shape of an object or class without providing implementation code.
- **`ioredis`**: A high-performance, full-featured Redis client library for Node.js.

---

### J
- **JWT (JSON Web Token)**: An open standard (RFC 7519) defining a compact, URL-safe container format for securely transmitting claims between parties as a JSON object, signed with a secret key or private key.
- **JWT Claims (`sub`, `exp`, `iat`)**: The key-value pairs stored in the decoded payload of a JWT:
  - `sub` (Subject): The unique user ID.
  - `exp` (Expiration Time): Unix timestamp when the token ceases to be valid.
  - `iat` (Issued At): Unix timestamp when the token was created.

---

### M
- **Magic Numbers (File Signatures)**: The first few bytes of a file that uniquely identify its true file type (e.g., `89 50 4E 47` for PNG, `FF D8 FF` for JPEG), preventing attackers from uploading malicious executables disguised with a fake `.jpg` extension.
- **Model (Mongoose)**: A compiled Mongoose constructor that provides the database interface for querying, creating, and updating documents in a specific MongoDB collection.

---

### O
- **ODM (Object Data Modeling)**: A software library (like Mongoose) that maps JavaScript/TypeScript objects to document collections in a NoSQL database like MongoDB.
- **One-Time Password (OTP)**: A temporary numeric or alphanumeric passcode valid for only one login session or transaction over a short duration (5 minutes in this project).
- **Operational Error**: A predictable error occurring during regular program execution (like entering the wrong password or duplicate email). Compare with *Programmer Error*.

---

### P
- **Programmer Error**: An unintended defect or bug in the source code (like accessing a property on `undefined` or a syntax error). Must be fixed by changing the code, not by user input.

---

### R
- **Rainbow Table**: A precomputed lookup table of reversed cryptographic hashes used by attackers to crack passwords. Completely neutralized by using a unique cryptographic salt for each password in Bcrypt.
- **Refresh Token Rotation**: A security mechanism where every time a refresh token is exchanged for a new access token, the old refresh token is immediately invalidated and a new one is issued.
- **Repository Pattern**: A design pattern that isolates the data layer from the business logic layer by providing a collection-like interface for accessing domain entities.

---

### S
- **Salt (Cryptographic)**: A sequence of random bits added to a password before hashing to ensure that identical passwords produce completely different hash strings, blocking rainbow table lookups.
- **Schema (Mongoose)**: A configuration object in Mongoose that defines document structure, default values, validators, and indexes for a MongoDB collection.
- **Service Layer**: The layer containing core business logic, domain rules, and workflow orchestration, completely independent of HTTP request/response objects.
- **`SIGINT` / `SIGTERM`**: POSIX operating system signals delivered to a process to request its termination:
  - `SIGINT`: Generated when a user presses `Ctrl+C`.
  - `SIGTERM`: Sent by process supervisors (Docker, Kubernetes) to request clean shutdown.
- **SOLID**: An acronym for five object-oriented design principles:
  - **S**ingle Responsibility Principle.
  - **O**pen/Closed Principle.
  - **L**iskov Substitution Principle.
  - **I**nterface Segregation Principle.
  - **D**ependency Inversion Principle.

---

### T
- **Token Family**: A tracking mechanism grouping all rotated refresh tokens belonging to a single continuous login session under a single UUID. If any previously-revoked token in the family is submitted, token theft is detected, and the entire family is immediately invalidated.
- **TTL (Time-To-Live)**: A timestamp or timer setting that dictates how long a piece of data remains in storage before being automatically deleted (supported natively by both MongoDB TTL indexes and Redis keys).
- **`tsx`**: A TypeScript execution tool for Node.js powered by `esbuild` that compiles and runs `.ts` files in memory without needing a manual pre-compilation step.

---

### Z
- **Zod**: A TypeScript-first schema declaration and validation library used to parse, validate, and infer types for runtime data structures.

