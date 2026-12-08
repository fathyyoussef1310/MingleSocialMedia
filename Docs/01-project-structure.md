# Chapter 1: Comprehensive Project Structure & File-by-File Breakdown

This chapter provides an exhaustive breakdown of the entire directory tree and every individual file in the application.

---

## 1. Complete Directory Tree

```
b:\Social_Media_App\
├── .env                              # Environment variable configuration
├── index.js                          # Standalone Node legacy placeholder
├── package.json                      # Project manifest, scripts, and dependencies
├── package-lock.json                 # Pinned dependency tree
├── tsconfig.json                     # TypeScript compiler configuration
├── Docs/
│   ├── db-design.md                  # Database entity design specifications
│   └── requirments.md                # Multi-phase project requirements and roadmap
├── src/
│   ├── app.ts                        # Express application factory and middleware pipeline
│   ├── routes.ts                     # Central API routing registry
│   ├── server.ts                     # Application entry point, HTTP server, and shutdown hooks
│   ├── app/                          # Domain/Feature modules
│   │   ├── abstract.ts               # Generic AbstractRepository base class
│   │   ├── auth/                     # Authentication feature module
│   │   │   ├── controller/
│   │   │   │   └── auth.controller.ts    # HTTP handlers for authentication
│   │   │   ├── dto/
│   │   │   │   └── dto.ts                # TypeScript interfaces for request bodies
│   │   │   ├── repository/
│   │   │   │   ├── auth.repository.ts    # Auth user repository specialization
│   │   │   │   ├── otp.repository.ts     # OTP database query methods
│   │   │   │   └── refreshToken.repository.ts # Refresh token query & revocation methods
│   │   │   ├── router/
│   │   │   │   └── Posts.Users.auth.router.ts              # Route endpoint declarations for /api/auth
│   │   │   └── service/
│   │   │       ├── auth.service.ts       # Core authentication business logic
│   │   │       └── token.service.ts      # JWT issuance, verification, and SHA-256 hashing
│   │   ├── comments/                 # Comments feature module (scaffolded)
│   │   │   ├── controller/comments.controller.ts
│   │   │   ├── repository/comments.repository.ts
│   │   │   ├── router/Posts.Users.auth.router.ts
│   │   │   └── services/comments.service.ts
│   │   ├── posts/                    # Posts feature module (core implemented)
│   │   │   ├── post.controller.ts
│   │   │   ├── post.repository.ts    # PostRepository extending AbstractRepository
│   │   │   ├── post.service.ts
│   │   │   └── Posts.Users.auth.router.ts
│   │   └── user/                     # User profile feature module
│   │       ├── controller/user.controller.ts
│   │       ├── repository/user.repository.ts # Concrete UserRepository implementation
│   │       ├── router/Posts.Users.auth.router.ts
│   │       └── service/user.service.ts
│   ├── lib/                          # Application-specific core & shared infrastructure
│   │   ├── auth/
│   │   │   └── authGuard.ts          # Express authentication middleware (JWT verification)
│   │   ├── cache/
│   │   │   ├── init.ts               # Redis cache provider singleton instance
│   │   │   └── withCache.ts          # HTTP route caching middleware interceptor
│   │   ├── config/
│   │   │   └── env.ts                # Centralized typed environment variable configuration
│   │   ├── db/
│   │   │   └── connections.ts        # Direct Mongoose connection initialization
│   │   ├── email/
│   │   │   ├── initEmail.ts          # Email provider singleton instances (Mailjet, Nodemailer)
│   │   │   └── nodeMailer.ts         # Direct Nodemailer utility helper
│   │   ├── enum/
│   │   │   └── enum.ts               # Application enums (Provider, Gender)
│   │   ├── error/
│   │   │   ├── AppError.ts           # Custom operational error class
│   │   │   └── errorhandler.ts       # Global Express 4-argument error handling middleware
│   │   ├── interface/
│   │   │   ├── PostsInterface.ts     # TypeScript interface for Post entity
│   │   │   ├── requestInterface.ts   # Express Request interface augmentation (user, correlationId)
│   │   │   └── UserInterface.ts      # TypeScript interface for User entity
│   │   ├── models/
│   │   │   ├── otp.model.ts          # Mongoose schema and model for OTP collection (TTL index)
│   │   │   ├── post.model.ts         # Mongoose schema and model for Posts collection
│   │   │   ├── refreshToken.model.ts # Mongoose schema for Refresh Tokens (family, revocation)
│   │   │   └── user.model.ts         # Mongoose schema and model for Users collection
│   │   ├── types/
│   │   │   ├── index.ts              # Global type re-exports and module augmentations
│   │   │   └── jwt.ts                # JWT module type extensions
│   │   ├── utils/
│   │   │   ├── bcrypt.ts             # Re-export bridge for hashing functions
│   │   │   ├── genrateToken.ts       # Utility helper for signing legacy JWTs
│   │   │   ├── googleauth.ts         # Google OAuth2 token verification utility
│   │   │   ├── hashPas.ts            # Bcrypt hashing and password comparison functions
│   │   │   └── otp.generator.ts      # 6-digit numeric OTP generation utility
│   │   └── validation/
│   │       └── validation.ts         # Generic Zod schema validation helper function
│   └── pkg/                          # Reusable, domain-agnostic technical utilities
│       ├── cache/
│       │   ├── cacheInterface.ts     # ICacheProvider interface contract
│       │   └── redis.ts              # RedisCacheProvider (ioredis implementation)
│       ├── correlation/
│       │   └── correlationId.ts      # Middleware for distributed tracing (X-Correlation-ID)
│       ├── email/
│       │   ├── mailInterface.ts      # MailProvider interface contract
│       │   ├── mailjet.ts            # MailJetProvider implementing MailProvider
│       │   └── nodeMailer.ts         # NodeMailerProvider implementing MailProvider
│       ├── fileValidation/
│       │   └── fileValidation.ts     # Magic-number buffer-level file upload validator
│       ├── logger/
│       │   └── logger.ts             # Structured JSON logger singleton with circular ref safety
│       └── utils/
│           └── time.ts               # Time conversion utilities (toMins, toSeconds)
```

---

## 2. Root Configuration & Project Files

### `package.json`
1. **What is it?** The project manifest defining metadata, dependencies, and execution scripts.
2. **Main Responsibility:** Declares runtime dependencies (`express`, `mongoose`, `bcrypt`, `jsonwebtoken`, `ioredis`, `node-mailjet`, `nodemailer`, `zod`), development tools (`typescript`, `tsx`, `@types/*`), and npm lifecycle scripts.
3. **Why created?** Standard configuration file required by the Node.js/npm ecosystem.
4. **Problem solved:** Eliminates manual tracking of external packages and versions.
5. **Why in root?** Node.js standard convention requires `package.json` in the project root.
6. **Dependents:** Used by `npm`, `tsx`, IDEs, and build runners.
7. **Dependencies:** References all packages installed in `node_modules/`.
8. **What if deleted?** Dependency installation and scripts (`npm run dev`) will break.
9. **Necessity:** **Mandatory**.
10. **Architecture role:** Acts as the foundation for package dependency management and runtime invocation.

### `tsconfig.json`
1. **What is it?** The TypeScript compiler configuration file.
2. **Main Responsibility:** Sets compiler options: target (`esnext`), module system (`nodenext`), output directory (`./dist`), source root (`./src`), strict type-checking flags (`strict: true`, `noUncheckedIndexedAccess: true`), and module resolution rules.
3. **Why created?** Configures how TypeScript compiles `.ts` files into production JavaScript.
4. **Problem solved:** Enforces strict type safety and guarantees modern ECMAScript module semantics.
5. **Why in root?** Standard location detected automatically by the TypeScript compiler (`tsc`).
6. **Dependents:** `tsc`, `tsx`, and IDE language servers.
7. **Dependencies:** None.
8. **What if deleted?** `tsc` falls back to default settings, breaking module resolution, path checking, and strict types.
9. **Necessity:** **Mandatory**.
10. **Architecture role:** Establishes type integrity and compile-time correctness across all layers.

### `.env`
1. **What is it?** Plaintext file containing local environment variable key-value pairs.
2. **Main Responsibility:** Stores environment-specific variables (`PORT`, `DB_URL`, `JWT_SECRET`, `HOST_REDIS`, `MAILJET_API_KEY`).
3. **Why created?** Separates dynamic configuration and secrets from source code (12-Factor App methodology).
4. **Problem solved:** Prevents hardcoding passwords, database URLs, and API keys into Git.
5. **Why in root?** Loaded automatically by the `dotenv` package from the working directory.
6. **Dependents:** `src/lib/config/env.ts`.
7. **Dependencies:** None.
8. **What if deleted?** `src/lib/config/env.ts` falls back to default fallback values, or connections fail if defaults are absent.
9. **Necessity:** **Mandatory in development/production**.
10. **Architecture role:** Externalizes environment configuration.

### `index.js`
1. **What is it?** A legacy placeholder entry point.
2. **Main Responsibility:** Prints a greeting (`Happy developing ✨`).
3. **Why created?** Default stub generated during `npm init`.
4. **Problem solved:** Serves as a harmless placeholder referenced by `"main": "index.js"` in `package.json`.
5. **Why in root?** Default Node.js entry point location.
6. **Dependents:** None in the active runtime (`tsx watch src/server.ts` bypasses it).
7. **Dependencies:** None.
8. **What if deleted?** No runtime impact if `package.json` `"main"` is pointed to `dist/server.js`.
9. **Necessity:** **Optional / Legacy**.
10. **Architecture role:** None (runtime uses `src/server.ts`).

---

## 3. Entry Point & Core Route Mounting

### `src/server.ts`
1. **What is it?** The main bootstrapper and application entry point.
2. **Main Responsibility:**
   - Invokes `createApp()` to configure Express.
   - Creates the Node.js HTTP server (`http.createServer(app)`).
   - Starts listening on the configured TCP port (`server.listen(config.port)`).
   - Registers process termination listeners (`SIGINT`, `SIGTERM`) for graceful shutdown.
3. **Why created?** Decouples server networking and lifecycle management from Express application routing.
4. **Problem solved:** Keeps `app.ts` pure and exportable for unit/integration testing without automatically binding to a network port.
5. **Why in `src/`?** Root of the source code hierarchy.
6. **Dependents:** Executed directly by `npm run dev` (`tsx watch src/server.ts`).
7. **Dependencies:** `src/app.ts`, `node:http`, `mongoose`, `src/lib/config/env.ts`.
8. **What if deleted?** The application has no entry point to start the HTTP server.
9. **Necessity:** **Mandatory**.
10. **Architecture role:** Infrastructure bootstrap and process orchestrator.

### `src/app.ts`
1. **What is it?** The Express application factory.
2. **Main Responsibility:**
   - Instantiates `express()`.
   - Mounts global middleware (body parser `express.json()`).
   - Mounts top-level API routes under `/api`.
   - Returns the configured `app` instance.
3. **Why created?** Encapsulates HTTP middleware and routing configuration in an easily testable function (`createApp()`).
4. **Problem solved:** Avoids side-effects when importing the Express app in automated tests (like Supertest).
5. **Why in `src/`?** Application-level orchestration file.
6. **Dependents:** `src/server.ts`.
7. **Dependencies:** `express`, `src/routes.ts`, `src/lib/config/env.ts`.
8. **What if deleted?** Express is never instantiated or configured.
9. **Necessity:** **Mandatory**.
10. **Architecture role:** HTTP Application Factory.

### `src/routes.ts`
1. **What is it?** The central route aggregator.
2. **Main Responsibility:** Combines all module routers into a unified router tree (mounts `authRoutes` under `/auth`).
3. **Why created?** Centralizes route declarations in one place.
4. **Problem solved:** Prevents `app.ts` from having to import every individual feature route file as the project expands.
5. **Why in `src/`?** Sits at the boundary between root application configuration and domain modules.
6. **Dependents:** `src/app.ts`.
7. **Dependencies:** `express`, `../src/app/auth/router/auth.router.ts`.
8. **What if deleted?** None of the feature routes are accessible via HTTP.
9. **Necessity:** **Mandatory**.
10. **Architecture role:** Master Route Dispatcher.

---

## 4. The Domain Layer (`src/app/`)

### `src/app/abstract.ts`
1. **What is it?** The Generic Repository Base Class (`AbstractRepository<T>`).
2. **Main Responsibility:** Provides standardized, generic CRUD operations (`createUser`, `updateUser`, `deleteUser`, `readOne`) backed by Mongoose's `Model<T>`.
3. **Why created?** Implements the **Repository Pattern** and eliminates duplicate database boilerplate across models.
4. **Problem solved:** Ensures consistent database operation signatures and abstracts low-level Mongoose query mechanics.
5. **Why in `src/app/`?** Shared abstract base class for all domain repositories.
6. **Dependents:** `src/app/user/repository/user.repository.ts`, `src/app/posts/post.repository.ts`.
7. **Dependencies:** `mongoose.Model`.
8. **What if deleted?** All concrete repositories extending it will fail to compile.
9. **Necessity:** **Core architectural foundation**.
10. **Architecture role:** Generic Data Access Abstraction.

### 4.1 Authentication Module (`src/app/auth/`)

#### `src/app/auth/controller/auth.controller.ts`
- **Responsibility:** Receives incoming Express HTTP requests (`req`), delegates processing to `AuthServices`, and formats HTTP responses (`res`) with appropriate status codes (201, 200) and JSON payloads.
- **Methods:**
  - `register`: Handles `POST /api/auth/register` (creates user, sends verification OTP, returns 201).
  - `login`: Handles `POST /api/auth/login` (authenticates credentials, returns tokens or 2FA challenge).
  - `verifyAccount`: Handles `POST /api/auth/verify-account` (validates OTP and marks user verified).
  - `forgetPassword`: Handles `POST /api/auth/forget-password` (validates OTP and resets password).
  - `sendOtp`: Handles `POST /api/auth/send-otp` (generates and emails OTP).
  - `loginWithGoogle`: Handles `POST /api/auth/login-with-google` (verifies Google ID token and logs in user).
  - `refreshSession`: Handles `POST /api/auth/refresh-token` (rotates refresh token and issues new tokens).
  - `twoStepVerification`: Handles `PATCH /api/auth/two-step-verification` (enables 2FA for verified user).
  - `verify2StepLogin`: Handles `POST /api/auth/two-step-verification-login` (validates 2FA OTP and issues session tokens).
- **Dependencies:** `express.RequestHandler`, `src/app/auth/service/auth.service.ts`.

#### `src/app/auth/service/auth.service.ts`
- **Responsibility:** The core business engine of authentication. Enforces security policies, coordinates between repositories, cache, mailers, token services, and hashing utilities.
- **Key Methods & Logic:**
  - `register(userData)`: Hashes password, persists user, generates OTP, caches OTP, sends verification email, returns sanitized public user profile.
  - `login(loginDto)`: Checks Redis brute-force ban (`login_banned:<email>`), finds user, verifies password, tracks failed attempts (`login_tries:<email>`), triggers 2FA if enabled, issues Access & Refresh token pair.
  - `verifyAccount(userData)`: Validates OTP against Redis cache (falling back to MongoDB), deletes OTP, sets `isVerified: true`.
  - `forgetPassword(...)`: Validates OTP, hashes new password, updates database, revokes all active refresh tokens for the user (session invalidation).
  - `refreshSession(refreshToken)`: Verifies token signature, checks database for token hash, detects token reuse (family revocation attack mitigation), issues new token pair.
  - `loginWithGoogle(idToken)`: Validates token with Google OAuth client, finds or provisions new user, issues tokens.
- **Dependencies:** `UserRepository`, `OtpRepository`, `RefreshTokenRepository`, `TokenService`, `ICacheProvider`, `MailProvider`, `bcrypt`, `googleauth`.

#### `src/app/auth/service/token.service.ts`
- **Responsibility:** Encapsulates JSON Web Token (JWT) cryptographic signing, verification, and SHA-256 token hashing.
- **Functions:**
  - `signAccess(user)`: Signs short-lived access JWT (payload: `sub`, `email`, `role`).
  - `signRefresh(user, family)`: Signs long-lived refresh JWT with unique `jwtid` (UUID) and `family` ID.
  - `verifyAccess(token)`: Cryptographically verifies access token signature.
  - `verifyRefresh(token)`: Cryptographically verifies refresh token signature.
  - `hash(token)`: Computes one-way `sha256` hexadecimal hash of refresh token for database storage.

#### `src/app/auth/dto/dto.ts`
- **Responsibility:** Defines strongly-typed TypeScript contracts representing incoming HTTP request payloads.
- **Exported Interfaces:**
  - `RegisterDto`: `{ userName, email, password, gender?, phoneNumber?, name? }`
  - `LoginDto`: `{ email, password }`
  - `SendOtpDto`: `{ email }`
  - `VerifyEmailDto`: `{ email, code?, otp? }`
  - `ForgetPasswordDto`: `{ email, code?, otp?, newPassword? }`
  - `RefreshTokenDto`: `{ refreshToken }`
  - `GoogleLoginDto`: `{ idToken }`
  - `TwoStepVerificationDto`: `{ email, code }`

#### `src/app/auth/repository/auth.repository.ts`
- **Responsibility:** Subclasses `UserRepository` specifically for authentication contexts.
- **Dependencies:** `src/app/user/repository/user.repository.ts`.

#### `src/app/auth/repository/otp.repository.ts`
- **Responsibility:** Direct database access for the `Otp` collection.
- **Methods:** `getOtpByEmail(email)`, `createOtp(email, code, expiredAt)`, `deleteOtp(email)`.

#### `src/app/auth/repository/refreshToken.repository.ts`
- **Responsibility:** Direct database access for the `RefreshToken` collection.
- **Methods:**
  - `create(data)`: Persists new refresh token record with family and expiration date.
  - `findByHash(tokenHash)`: Locates token by its SHA-256 hash.
  - `revokeFamily(family)`: Invalidates all tokens in a family (triggered upon token theft detection).
  - `revokeIfActive(id)`: Atomically revokes single active token during token rotation.
  - `revokeAllForUser(user)`: Revokes all tokens owned by a user (triggered on password reset).

#### `../src/app/auth/router/auth.router.ts`
- **Responsibility:** Maps HTTP methods and endpoint paths to `AuthController` handler functions.
- **Endpoints Registered:**
  - `POST /register` -> `authController.register`
  - `POST /login` -> `authController.login`
  - `POST /verify-account` -> `authController.verifyAccount`
  - `POST /forget-password` -> `authController.forgetPassword`
  - `POST /send-otp` -> `authController.sendOtp`
  - `POST /login-with-google` -> `authController.loginWithGoogle`
  - `POST /refresh-token` -> `authController.refreshSession`
  - `PATCH /two-step-verification` -> `authController.twoStepVerification`
  - `POST /two-step-verification-login` -> `authController.verify2StepLogin`

---

### 4.2 User Module (`src/app/user/`)

#### `src/app/user/repository/user.repository.ts`
- **Responsibility:** Extends `AbstractRepository<IUser>` with specialized user query methods.
- **Methods:**
  - `findByEmail(email)`: Finds user document by email.
  - `checkUserByEmail(email)`: Finds user document and explicitly selects the `+password` field.
  - `updateUserByEmail(email, updateData)`: Atomically updates user by email and returns updated document.
  - `findUserById(id)`: Finds user by ObjectId.
  - `findVerifiedUsers()`: Finds all users with `isVerified: true`.

#### `src/app/user/controller/user.controller.ts`, `service/user.service.ts`, `router/route.ts`
- **Status:** Architectural stubs reserved for User Profile features (getting user profile, editing profile, privacy settings).

---

### 4.3 Posts & Comments Modules (`src/app/posts/` & `src/app/comments/`)

#### `src/app/posts/post.repository.ts`
- **Responsibility:** Concrete repository extending `AbstractRepository<IPost>` bound to the Mongoose `Post` model.

#### `src/app/posts/post.controller.ts`, `post.service.ts`, `Posts.route.ts`
- **Status:** Scaffolded stubs reserved for creating, editing, and listing posts.

#### `src/app/comments/*`
- **Status:** Scaffolded stubs reserved for threaded comment logic.

---

## 5. The Application Shared Core (`src/lib/`)

### `src/lib/config/env.ts`
- **Responsibility:** Centralizes environment configuration. Validates and assigns defaults for database URLs, ports, JWT secrets, Redis connection parameters, and email credentials.

### `src/lib/error/AppError.ts`
- **Responsibility:** Subclasses standard `Error` to represent **Operational Errors** (user mistakes, failed logins, invalid input) with an HTTP status code (`statusCode`) and `isOperational = true`.

### `src/lib/error/errorhandler.ts`
- **Responsibility:** Express global error-handling middleware. Intercepts all rejected promises or thrown errors, logs them, and formats clean JSON responses preventing stack trace leakage in production.

### `../src/lib/Middleware`
- **Responsibility:** Express middleware protecting private routes. Extracts JWT from cookies or headers, validates signature, attaches decoded payload to `req.user`, and calls `next()`.

### `src/lib/cache/init.ts` & `src/lib/cache/withCache.ts`
- **Responsibility:** 
  - `init.ts`: Exports initialized `cacheProvider` singleton.
  - `withCache.ts`: Express route middleware that intercepts `res.json()`, caching HTTP responses in Redis for a configurable TTL and setting `X-Cache: HIT` / `X-Cache: MISS` headers.

### `src/lib/models/`
- **`user.model.ts`**: Defines Mongoose schema for `User` (`userName`, `email`, `password`, `provider`, `gender`, `isVerified`, `twoStepVerification`, `role`).
- **`otp.model.ts`**: Defines Mongoose schema for `Otp` with a TTL index on `expiredAt` (`expires: 0`), instructing MongoDB to automatically delete expired OTP documents.
- **`refreshToken.model.ts`**: Defines schema for `RefreshToken` storing `tokenHash`, `family`, `revokedAt`, and expiration TTL.
- **`post.model.ts`**: Defines schema for `Post` (`title`, `content`, `userId`, `commentsCount`, `reactionsCount`, `allowComments`).

### `src/lib/utils/`
- **`hashPas.ts` & `bcrypt.ts`**: Provides `hashPassword` (using bcrypt cost factor 10) and `comparePassword`.
- **`otp.generator.ts`**: Cryptographically generates 6-digit random verification codes.
- **`googleauth.ts`**: Uses `google-auth-library` to verify external Google OAuth ID tokens.
- **`genrateToken.ts`**: Legacy helper for signing access tokens.
- **`validation/validation.ts`**: Generic utility wrapping Zod schema parsing and formatting errors into `AppError(400)`.

---

## 6. Reusable Infrastructure Packages (`src/pkg/`)

### `src/pkg/cache/`
- **`cacheInterface.ts`**: Declares `ICacheProvider` (`get`, `set`, `del`).
- **`redis.ts`**: `RedisCacheProvider` implementing `ICacheProvider` with `ioredis`.

### `../src/pkg/Notifications`
- **`mailInterface.ts`**: Declares `MailProvider` (`sendEmail(email, subject, html)`).
- **`mailjet.ts`**: Mailjet API driver implementing `MailProvider`.
- **`nodeMailer.ts`**: Nodemailer SMTP driver implementing `MailProvider`.

### `src/pkg/correlation/correlationId.ts`
- **Responsibility:** Middleware generating unique UUIDs per HTTP request (`req.correlationId` and header `X-Correlation-ID`) for distributed tracing and log correlation.

### `src/pkg/fileValidation/fileValidation.ts`
- **Responsibility:** File upload validator inspecting file magic numbers (byte signatures) to verify genuine MIME types (PNG, JPEG, GIF, WebP) and block spoofed file extensions.

### `src/pkg/logger/logger.ts`
- **Responsibility:** Singleton JSON logger handling circular object references, error stack extraction, and structured output.

### `src/pkg/utils/time.ts`
- **Responsibility:** Conversion functions (`toMins`, `toSeconds`) converting units (hours, days, minutes) into milliseconds or seconds.

