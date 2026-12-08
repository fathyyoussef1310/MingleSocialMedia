# Chapter 2: Application Architecture & Design Patterns

## 1. Architectural Philosophy: The Layered Pattern

The **Social Media App** is architected using the **Layered (N-Tier) Architectural Pattern**, enhanced with **Clean Architecture** principles and **Domain-Driven Module Separation**.

Instead of mixing HTTP parsing, database querying, business validation, and email sending into large route functions, the application enforces a strict separation into dedicated responsibility tiers:

```mermaid
graph TD
    subgraph Client_Tier ["1. Client Tier"]
        Client["Browser / Mobile Client / Postman"]
    end

    subgraph Presentation_Tier ["2. Presentation & HTTP Tier"]
        Server["HTTP Server (server.ts)"] --> App["Express Application (app.ts)"]
        App --> Middleware["Middleware Pipeline (JSON parser, CORS, etc.)"]
        Middleware --> Router["Router (routes.ts -> Posts.Users.auth.router.ts)"]
        Router --> Controller["Controller (auth.controller.ts)"]
    end

    subgraph Business_Tier ["3. Business Logic Tier (Service Layer)"]
        Controller --> Service["Service (auth.service.ts, token.service.ts)"]
    end

    subgraph Persistence_Tier ["4. Persistence & Data Access Tier"]
        Service --> Repository["Repository (user.repository.ts, etc.)"]
        Repository --> BaseRepo["AbstractRepository (abstract.ts)"]
        BaseRepo --> Model["Mongoose Model (user.model.ts)"]
        Model --> Database[("MongoDB Database")]
    end

    subgraph Infrastructure_Tier ["5. Infrastructure & Provider Tier"]
        Service --> CacheProvider["Cache Provider (pkg/cache/redis.ts)"]
        Service --> MailProvider["Mail Provider (pkg/email/mailjet.ts)"]
        CacheProvider --> Redis[("Redis In-Memory Engine")]
        MailProvider --> MailjetAPI["Mailjet / SMTP Gateway"]
    end

    Client -->|HTTP Request| Server
    Controller -->|HTTP Response (JSON)| Client
```

---

## 2. Deep Dive: Layer-by-Layer Responsibilities

### 1. Presentation & HTTP Layer (Controllers & Routers)
- **Files**: `../src/app/auth/router/auth.router.ts`, `src/app/auth/controller/auth.controller.ts`.
- **Role**: 
  - Translates network protocols (HTTP) into internal application method calls.
  - Parses parameters from `req.body`, `req.params`, `req.query`, and `req.headers`.
  - Never performs database queries directly.
  - Never executes cryptographic hashing or token generation.
  - Returns appropriate HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`).
- **Communication Direction**: Calls the Service layer; receives data; formats JSON output.

### 2. Service Layer (Business Logic)
- **Files**: `src/app/auth/service/auth.service.ts`, `src/app/auth/service/token.service.ts`.
- **Role**:
  - The "brain" of the application. Enforces business rules and workflows.
  - Decides *when* a user can log in, *when* an account is banned, *when* an OTP is expired, and *what* data is private.
  - Orchestrates multiple repositories (e.g. creating a user, creating an OTP record, invalidating refresh tokens).
  - Agnostic of HTTP: Does not accept `req` or `res` objects. Methods accept plain JavaScript objects/primitives and return plain objects or throw domain exceptions (`AppError`). This makes services 100% unit-testable without mock HTTP servers.
- **Communication Direction**: Receives data from Controllers; coordinates with Repositories, Caches, and Providers.

### 3. Repository Layer (Data Access Pattern)
- **Files**: `src/app/abstract.ts`, `src/app/user/repository/user.repository.ts`, `src/app/auth/repository/otp.repository.ts`, `src/app/auth/repository/refreshToken.repository.ts`.
- **Role**:
  - Encapsulates all data access logic.
  - Mediates between the domain service and Mongoose data mappers.
  - `AbstractRepository<T>` provides standard CRUD (`createUser`, `updateUser`, `deleteUser`, `readOne`).
  - Specialized repositories (`UserRepository`) append custom domain queries (`findByEmail`, `checkUserByEmail`, `updateUserByEmail`).
  - Shields business services from underlying database query syntax (e.g., if MongoDB was swapped for PostgreSQL or Prisma in the future, only repositories would change; services remain untouched).
- **Communication Direction**: Invoked by Services; queries Mongoose Models.

### 4. Model & Schema Layer (Domain Entities)
- **Files**: `src/lib/models/user.model.ts`, `src/lib/models/otp.model.ts`, `src/lib/models/refreshToken.model.ts`, `src/lib/models/post.model.ts`.
- **Role**:
  - Defines the database schema, field types, validation rules, default values, and indexes.
  - Implements database-level automation:
    - **TTL (Time-To-Live) Indexes**: `Otp` model uses `{ expires: 0 }` on `expiredAt` so MongoDB cleans up expired codes automatically.
    - **Compound Indexes**: `RefreshToken` indexes `expiresAt` and creates a unique constraint on `tokenHash`.
    - **Auditing**: Automatically manages `createdAt` and `updatedAt` timestamps.

### 5. Infrastructure & Drivers Layer (`src/pkg/` & `src/lib/`)
- **Files**: `src/pkg/cache/`, `../src/pkg/Notifications`, `src/pkg/logger/`, `src/pkg/fileValidation/`.
- **Role**:
  - Provides reusable technical capabilities that have zero knowledge of "Social Media" or "User" concepts.
  - Adheres to the **Dependency Inversion Principle (DIP)**:
    - `ICacheProvider` defines caching contracts (`get`, `set`, `del`); `RedisCacheProvider` implements it.
    - `MailProvider` defines email contracts (`sendEmail`); `MailJetProvider` and `NodeMailerProvider` implement it.

---

## 3. Communication Matrix: Who Can Talk to Whom?

Strict architectural rules govern dependencies between layers:

```mermaid
classDiagram
    class Controller {
        +register(req, res, next)
        +login(req, res, next)
    }
    class Service {
        +register(dto)
        +login(dto)
    }
    class Repository {
        +findByEmail(email)
        +createUser(data)
    }
    class Model {
        +Mongoose Schema
    }
    class Infrastructure {
        +RedisCacheProvider
        +MailJetProvider
    }

    Controller --> Service : Calls (Allowed)
    Service --> Repository : Calls (Allowed)
    Service --> Infrastructure : Calls (Allowed)
    Repository --> Model : Queries (Allowed)
    
    Controller ..> Repository : FORBIDDEN (Bypasses Business Rules)
    Controller ..> Model : FORBIDDEN (Tight Coupling)
    Repository ..> Controller : FORBIDDEN (Circular Dependency)
    Service ..> Controller : FORBIDDEN (Protocol Coupling)
```

| Source Layer | Permitted Target Layer | Forbidden Target Layer | Reason |
| :--- | :--- | :--- | :--- |
| **Controller** | Service, DTO, Express Types | Repository, Model, Database | Controllers must not touch database logic directly; that bypasses business rules and validations. |
| **Service** | Repository, Provider, DTO, Utils | Controller, Express (`req`/`res`) | Services must remain pure and reusable across HTTP, WebSockets, or CLI jobs. |
| **Repository** | Model, Mongoose | Controller, Service | Repositories only fetch and persist data; they do not dictate business workflows. |
| **Model** | Database Driver (Mongoose) | Any application layer | Models represent persistent structure only. |
| **Infrastructure** | Standard APIs, 3rd party SDKs | Domain layers (`Auth`, `User`, `Posts`)| Infrastructure tools must remain generic and domain-agnostic. |

---

## 4. Architectural Patterns Applied

### 1. Repository Pattern
Abstracts database operations behind high-level domain methods. In our code, `UserRepository` hides whether Mongoose uses `findOne`, `lean()`, or aggregation pipelines.

### 2. Dependency Injection (DI)
Classes accept their dependencies through constructor parameters with sensible defaults:
```typescript
export class AuthServices {
    constructor(
        private readonly userRepository: UserRepository = defaultUserRepo,
        private readonly mailProvider: MailProvider = mailJetProvider,
        private readonly otpRepo: OtpRepository = defaultOtpRepo,
        private readonly refreshTokenRepo: RefreshTokenRepository = defaultRefreshRepo,
        private readonly tokenService: TokenService = defaultTokenService,
        private readonly cache: ICacheProvider = cacheProvider
    ) {}
}
```
*Why this matters*: When writing unit tests, you can pass mock repositories and mock email providers without running MongoDB or Redis. In production, default arguments automatically wire up live services.

### 3. Factory Pattern
Used in `src/app.ts` (`createApp()`) to generate configured Express instances on demand.

### 4. Singleton Pattern
Applied to logger (`src/pkg/logger/logger.ts`), cache provider (`src/lib/cache/init.ts`), and service instances (`src/app/auth/service/auth.service.ts`) to ensure single shared connections and memory efficiency.

