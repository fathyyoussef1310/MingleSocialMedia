# COMPLETE PROJECT ARCHITECTURE, EXECUTION FLOW & FILE-BY-FILE GUIDE
**Project:** Social Media App (Node.js + Express 5 + TypeScript + MongoDB + Redis)  
**Author:** Senior Backend Software Architect & Technical Mentor  
**Date:** November 2026  
**Target File:** `PROJECT_COMPLETE_ARCHITECTURE_GUIDE.md`  

---

## TABLE OF CONTENTS

1. [EXECUTIVE ARCHITECTURAL SUMMARY](#executive-architectural-summary)
2. [PHASE 1: COMPLETE PROJECT DISCOVERY](#phase-1-complete-project-discovery)
   - 1.1 Project Structure Tree & File Inventory
   - 1.2 Architectural Layer Classification
   - 1.3 Configuration Files & Environment Analysis
   - 1.4 Excluded & Generated Directories
   - 1.5 Entry Point Identification
3. [PHASE 2: FILE-BY-FILE EXPLANATION (EVERY SOURCE FILE)](#phase-2-file-by-file-explanation)
   - 2.1 Core Application & Entry Points (`src/server.ts`, `src/app.ts`, `src/routes.ts`, `src/app/abstract.ts`)
   - 2.2 Authentication Module (`src/app/auth/*`)
   - 2.3 User Module (`src/app/user/*`)
   - 2.4 Posts Module (`src/app/posts/*`)
   - 2.5 Comments Module (`src/app/comments/*`)
   - 2.6 Domain Interfaces & Declaration Merging (`src/lib/interface/*`, `src/lib/types/*`)
   - 2.7 Mongoose Models & Schemas (`src/lib/models/*`)
   - 2.8 Shared Libraries & Infrastructure Adapters (`src/lib/*`)
   - 2.9 Internal Utility Packages (`src/pkg/*`)
   - 2.10 Root Configuration Files (`package.json`, `tsconfig.json`, `.env`, `index.js`)
4. [PHASE 3: COMPLETE APPLICATION STARTUP LIFECYCLE](#phase-3-complete-application-startup-lifecycle)
   - 3.1 Chronological Initialization Order
   - 3.2 Detailed Step-by-Step Execution Trace
   - 3.3 Failure Modes & Recovery Strategies
5. [PHASE 4: COMPLETE HTTP REQUEST LIFECYCLE](#phase-4-complete-http-request-lifecycle)
   - 4.1 Request 1: User Registration Flow
   - 4.2 Request 2: User Login Flow
   - 4.3 Request 3: Authentication & Authorization via `authGuard`
   - 4.4 Request 4: Refresh Token Rotation (RTR) & Reuse Detection
   - 4.5 Request 5: Logout Flow & Session Revocation
   - 4.6 Request 6: Protected Resource Access
   - 4.7 Request 7: Cache-Aside Flow with Redis (`withCache`)
   - 4.8 Request 8: Secure File Upload with Magic Number Validation
   - 4.9 Request 9: Email & OTP Verification Flow
6. [PHASE 5: ARCHITECTURE DIAGRAMS (MERMAID)](#phase-5-architecture-diagrams)
   - Diagram 1: Complete Project Architecture
   - Diagram 2: Application Startup Flow
   - Diagram 3: Registration Sequence Diagram
   - Diagram 4: Login Sequence Diagram
   - Diagram 5: Authentication Flow (`authGuard`)
   - Diagram 6: Error Handling Flow
   - Diagram 7: Complete File Dependency Diagram
   - Diagram 8: Application Shutdown Flow
7. [PHASE 6: DATA FLOW & OBJECT RELATIONSHIPS](#phase-6-data-flow--object-relationships)
   - 6.1 Express Request & Response Transformation
   - 6.2 DTO Validation with Zod
   - 6.3 Interface Contracts vs. Hydrated Mongoose Documents
   - 6.4 Repository Pattern & Model Decoupling
   - 6.5 Service Layer Orchestration & Dependency Injection
   - 6.6 JWT Claims Propagation & Declaration Merging
   - 6.7 Error Propagation & Stack Preservation
   - 6.8 Cache-Aside Invalidation Mechanics
8. [PHASE 7: SOLID & ARCHITECTURAL REVIEW](#phase-7-solid--architectural-review)
   - 7.1 Single Responsibility Principle (SRP)
   - 7.2 Open/Closed Principle (OCP)
   - 7.3 Liskov Substitution Principle (LSP)
   - 7.4 Interface Segregation Principle (ISP)
   - 7.5 Dependency Inversion Principle (DIP)
   - 7.6 Architectural Strengths & Critical Opportunities
9. [PHASE 8: FINAL DEVELOPER LEARNING ROADMAP](#phase-8-final-developer-learning-roadmap)
   - 8.1 Study Sequence: From Novice to Architect
   - 8.2 Foundational TypeScript Concepts
   - 8.3 Node.js & Express Internal Mechanics
   - 8.4 Distributed Systems & Production Readiness

---

# EXECUTIVE ARCHITECTURAL SUMMARY

The **Social Media App** backend is an enterprise-grade RESTful API built on **Node.js**, **Express 5**, and **TypeScript**. The application leverages a **Layered N-Tier Architecture** enriched with the **Repository Pattern**, **Dependency Inversion (DIP)**, and **Adapter Pattern**.

### Core Technical Characteristics
- **Language & Runtime:** TypeScript 7.0.2 compiled under strict ESNext/NodeNext target specifications, running on Node.js.
- **Web Framework:** Express 5.3.0, taking advantage of native async route error handling and enhanced routing mechanics.
- **Database Layer:** MongoDB with **Mongoose 9.12.1**, employing strict schema validation, Time-To-Live (TTL) automatic document expiration, and relational population.
- **Caching Layer:** Redis via **ioredis 6.0.0**, implementing non-blocking lazy connections, retry limits, and higher-order function caching (`withCache`).
- **Security & Cryptography:** 
  - **Bcrypt** adaptive hashing (10 salt rounds) for password storage.
  - Dual-token authentication with short-lived **JWT Access Tokens** and long-lived **Refresh Tokens**.
  - **Refresh Token Rotation (RTR)** with **Family Grouping** and cryptographic SHA-256 token hashing to immediately detect and neutralize token replay attacks.
  - **Google OAuth 2.0** integration verifying ID token signatures with Google public keys.
  - **Magic Number File Type Validation** using binary buffer signatures to prevent malicious payload uploads disguised as images.
- **Observability:** Distributed request tracing using UUID v4 **Correlation IDs** injected into HTTP request contexts and response headers (`X-Correlation-ID`), combined with structured JSON logging equipped with circular reference protection.

---

# PHASE 1: COMPLETE PROJECT DISCOVERY

## 1.1 Project Structure Tree & File Inventory

Below is the exhaustive file inventory of the project, excluding generated build artifacts (`dist/`) and third-party dependencies (`node_modules/`):

```text
B:\Social_Media_App
├── .env                                       # Environment variable declarations
├── index.js                                   # Legacy initialization stub
├── package.json                               # Project metadata, scripts, dependencies
├── package-lock.json                          # Pinned dependency tree
├── tsconfig.json                              # TypeScript compiler configuration
├── src/                                       # Primary TypeScript source code
│   ├── app.ts                                 # Express application factory & global pipeline
│   ├── routes.ts                              # Central API v1 route aggregator
│   ├── server.ts                              # Application entry point & process lifecycle
│   ├── app/                                   # Domain Feature Modules
│   │   ├── abstract.ts                        # Abstract base repository (AbstractRepository<T>)
│   │   ├── auth/                              # Authentication Domain Module
│   │   │   ├── controller/
│   │   │   │   └── auth.controller.ts         # Auth HTTP controller (register, login, OTP, tokens)
│   │   │   ├── dto/
│   │   │   │   └── dto.ts                     # Zod DTO schemas and inferred TypeScript types
│   │   │   ├── repository/
│   │   │   │   ├── auth.repository.ts         # User database queries for authentication
│   │   │   │   ├── otp.repository.ts          # OTP code queries and persistence
│   │   │   │   └── refreshToken.repository.ts # Refresh token queries, revocation, family lookups
│   │   │   ├── router/
│   │   │   │   └── Posts.Users.auth.router.ts                   # Auth endpoint declarations (/api/v1/auth)
│   │   │   └── service/
│   │   │       ├── auth.service.ts            # Core authentication business logic & orchestrations
│   │   │       └── token.service.ts           # JWT generation, verification, Refresh Token Rotation
│   │   ├── comments/                          # Comments Domain Module
│   │   │   ├── controller/
│   │   │   │   └── comments.controller.ts     # Comment HTTP request handlers
│   │   │   ├── repository/
│   │   │   │   └── comments.repository.ts     # Comment data access layer
│   │   │   ├── router/
│   │   │   │   └── Posts.Users.auth.router.ts                   # Comment endpoint routing
│   │   │   └── services/
│   │   │       └── comments.service.ts        # Comment business logic
│   │   ├── posts/                             # Posts Domain Module
│   │   │   ├── post.controller.ts             # Post HTTP endpoints
│   │   │   ├── post.repository.ts             # Post data access layer extending AbstractRepository
│   │   │   ├── post.service.ts                # Post business logic and reactions
│   │   │   └── Posts.Users.auth.router.ts                       # Post endpoint routing (/api/v1/posts)
│   │   └── user/                              # User Profile Domain Module
│   │       ├── controller/
│   │       │   └── user.controller.ts         # User profile HTTP controller
│   │       ├── repository/
│   │       │   └── user.repository.ts         # User database operations
│   │       ├── router/
│   │       │   └── Posts.Users.auth.router.ts                   # User profile routing (/api/v1/user)
│   │       └── service/
│   │           └── user.service.ts            # User profile business services
│   ├── lib/                                   # Shared Domain Libraries & Adapters
│   │   ├── auth/
│   │   │   └── authGuard.ts                   # JWT Bearer authentication middleware
│   │   ├── cache/
│   │   │   ├── init.ts                        # Cache provider singleton initialization
│   │   │   └── withCache.ts                   # Higher-order cache wrapper function
│   │   ├── config/
│   │   │   └── env.ts                         # Strongly typed environment configuration
│   │   ├── db/
│   │   │   └── connections.ts                 # MongoDB Mongoose connection manager
│   │   ├── email/
│   │   │   ├── initEmail.ts                   # Email provider factory (Nodemailer vs. Mailjet)
│   │   │   └── nodeMailer.ts                  # Shared Nodemailer instance
│   │   ├── enum/
│   │   │   └── enum.ts                        # Domain enums (Gender, Provider, Role)
│   │   ├── error/
│   │   │   ├── AppError.ts                    # Operational error class with HTTP status codes
│   │   │   └── errorhandler.ts                # Express global error-handling middleware
│   │   ├── interface/
│   │   │   ├── PostsInterface.ts              # Post domain entity interface (IPost)
│   │   │   ├── requestInterface.ts            # Express declaration merging (req.user, correlationId)
│   │   │   └── UserInterface.ts               # User domain entity interface (IUser)
│   │   ├── models/
│   │   │   ├── otp.model.ts                   # Mongoose model for OTPs with TTL index
│   │   │   ├── post.model.ts                  # Mongoose model for Posts
│   │   │   ├── refreshToken.model.ts          # Mongoose model for Refresh Tokens (RTR)
│   │   │   └── user.model.ts                  # Mongoose model for Users
│   │   ├── types/
│   │   │   ├── index.ts                       # Types barrel re-export
│   │   │   └── jwt.ts                         # jsonwebtoken declaration augmentation
│   │   ├── utils/
│   │   │   ├── bcrypt.ts                      # Re-export bridge for password hashing
│   │   │   ├── genrateToken.ts                # Lightweight JWT generator
│   │   │   ├── googleauth.ts                  # Google OAuth2 ID token verification
│   │   │   ├── hashPas.ts                     # Bcrypt hashing and timing-safe comparison
│   │   │   └── otp.generator.ts               # 6-digit numeric OTP generator
│   │   └── validation/
│   │       └── validation.ts                  # Generic Zod request body validation utility
│   └── pkg/                                   # Standalone Infrastructure Packages
│       ├── cache/
│       │   ├── cacheInterface.ts              # Cache provider interface (ICacheProvider)
│       │   └── redis.ts                       # Concrete Redis cache provider (ioredis)
│       ├── correlation/
│       │   └── correlationId.ts               # Distributed tracing correlation ID middleware
│       ├── email/
│       │   ├── mailInterface.ts               # Email provider interface (MailProvider)
│       │   ├── mailjet.ts                     # Concrete Mailjet API email provider
│       │   └── nodeMailer.ts                  # Concrete Nodemailer SMTP email provider
│       ├── fileValidation/
│       │   └── fileValidation.ts              # Binary magic number file validation middleware
│       ├── logger/
│       │   └── logger.ts                      # Structured JSON logger with circular reference guard
│       └── utils/
│           └── time.ts                        # Time unit conversion helpers (toMins, toSeconds)
```

---

## 1.2 Architectural Layer Classification

The project strictly organizes files into standardized architectural layers:

```
+---------------------------------------------------------------------------------------+
|                                    CLIENT LAYER                                       |
|                  Web Browser, Mobile Client, Postman, API Consumers                   |
+---------------------------------------------------------------------------------------+
                                           | HTTP Requests (JSON / Headers / Cookies)
                                           v
+---------------------------------------------------------------------------------------+
|                                PRESENTATION LAYER                                     |
|  - Server Bootstrap: src/server.ts                                                    |
|  - Express Application: src/app.ts                                                    |
|  - Routing: src/routes.ts, src/app/*/Posts.Users.auth.router.ts                                         |
|  - Global Middlewares: correlationId, express.json, urlencoded, logger               |
|  - Security Middlewares: authGuard, fileValidation                                    |
|  - Controllers: auth.controller.ts, post.controller.ts, user.controller.ts            |
|  - Error Boundary: errorhandler.ts, AppError.ts                                       |
+---------------------------------------------------------------------------------------+
                                           | Validated DTOs & Service Invocations
                                           v
+---------------------------------------------------------------------------------------+
|                                  BUSINESS LAYER                                       |
|  - Authentication Service: src/app/auth/service/auth.service.ts                       |
|  - Token Service: src/app/auth/service/token.service.ts                               |
|  - Domain Services: post.service.ts, user.service.ts, comments.service.ts            |
|  - Validation Logic: Zod Schemas (dto.ts), validateBody (validation.ts)               |
+---------------------------------------------------------------------------------------+
                                           | Entities, Filters, Updates
                                           v
+---------------------------------------------------------------------------------------+
|                                DATA ACCESS LAYER                                      |
|  - Generic Repository: src/app/abstract.ts (AbstractRepository<T>)                   |
|  - Concrete Repositories: auth.repository.ts, otp.repository.ts,                      |
|                           refreshToken.repository.ts, post.repository.ts              |
|  - Mongoose Models & Schemas: user.model.ts, post.model.ts, otp.model.ts,             |
|                               refreshToken.model.ts                                   |
+---------------------------------------------------------------------------------------+
                                           | Network Sockets / Drivers
                                           v
+---------------------------------------------------------------------------------------+
|                       INFRASTRUCTURE & PERSISTENCE LAYER                              |
|  - MongoDB Database: Connection via Mongoose (connections.ts)                        |
|  - Redis Cache: ioredis provider (redis.ts), cache-aside wrapper (withCache.ts)       |
|  - Email Transports: Nodemailer (SMTP), Mailjet (REST API v3.1)                       |
|  - External Auth Provider: Google OAuth2 Client (googleauth.ts)                       |
+---------------------------------------------------------------------------------------+
```

---

## 1.3 Configuration Files & Environment Analysis

### 1. `package.json`
- **Name:** `SocialMediaApp` (v1.0.0, private).
- **Execution Scripts:**
  - `"dev": "tsx watch src/server.ts"`: Uses `tsx` (TypeScript Execute) to run the TypeScript entry point directly in watch mode with on-the-fly transpilation and automatic restart on file change.
  - `"test"`: Error placeholder (`exit 1`), indicating test suites are not yet configured.
- **Production Dependencies (`dependencies`):**
  - `express (^5.3.0)`: Underlying HTTP web server framework.
  - `mongoose (^9.12.1)` & `mongodb (^7.9.0)`: ODM and driver for MongoDB persistence.
  - `ioredis (^6.0.0)`: High-performance Redis client.
  - `jsonwebtoken (^9.0.3)`: Signing and verifying JWT authentication tokens.
  - `bcrypt (^6.0.0)`: Secure password hashing algorithm.
  - `zod (^4.6.7)`: Declarative runtime schema validation and static type inference.
  - `google-auth-library (^11.3.4)`: Google OpenID Connect ID token verification.
  - `nodemailer (^10.6.0)`: SMTP email delivery client.
  - `node-mailjet (^6.0.11)`: Mailjet transactional email HTTP API SDK.
  - `dotenv (^18.0.10)`: Environment variable loader from `.env`.
- **Development Dependencies (`devDependencies`):**
  - `typescript (^7.0.2)`: Official TypeScript compiler.
  - `tsx (^4.23.15)`: Fast TypeScript runner powered by esbuild.
  - Type definitions (`@types/express`, `@types/jsonwebtoken`, `@types/bcrypt`, `@types/mongoose`).

### 2. `tsconfig.json`
- `"rootDir": "./src"`, `"outDir": "./dist"`: Enforces strict separation between TypeScript source files and compiled JavaScript outputs.
- `"module": "nodenext"`, `"target": "esnext"`: Compiles to modern ECMAScript standard with Node.js ESM/CommonJS interoperability.
- `"strict": true`: Activates full TypeScript type-checking checks (`noImplicitAny`, `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`).
- `"exactOptionalPropertyTypes": true`: Distinguishes between omitted properties and properties explicitly assigned `undefined`.
- `"noUncheckedIndexedAccess": true`: Accessing arrays or objects with index signatures automatically types the result as `T | undefined`, preventing out-of-bounds runtime errors.
- `"declaration": true`, `"declarationMap": true`: Emits `.d.ts` declaration files for library consumption.

### 3. `.env` File & `src/lib/config/env.ts`
The application centralizes all environment variables in `src/lib/config/env.ts`. When a variable is absent from `.env`, safe, resilient defaults are provided:

| Variable | Current `.env` Value | Default Fallback in `env.ts` | Usage |
| :--- | :--- | :--- | :--- |
| `PORT` | `3000` | `3000` | HTTP port on which Express listens |
| `DB_URL` | `https://127.0.0.1:8080/FaceBook` | `mongodb://127.0.0.1:27017/facebook` | MongoDB connection URI |
| `JWT_SECRET` | *(Not in .env)* | `"secret"` | Secret key used to sign Access Tokens |
| `REFRESH_SECRET` | *(Not in .env)* | `"refresh_secret"` | Secret key used to sign Refresh Tokens |
| `GOOGLE_CLIENT_ID`| *(Not in .env)* | `""` | Google OAuth2 Client ID for audience check |
| `REDIS_HOST` | *(Not in .env)* | `"127.0.0.1"` | Hostname for Redis connection |
| `REDIS_PORT` | *(Not in .env)* | `6379` | Port for Redis connection |
| `REDIS_USER` | *(Not in .env)* | `""` | Optional Redis ACL username |
| `REDIS_PASS` | *(Not in .env)* | `""` | Optional Redis password |
| `MAIL_PROVIDER` | *(Not in .env)* | `"nodemailer"` | Active email provider (`nodemailer` or `mailjet`) |
| `MAIL_FROM_NAME` | *(Not in .env)* | `"Social Media App"` | Default sender display name |
| `MAIL_FROM_EMAIL`| *(Not in .env)* | `"support@socialmedia.com"`| Default sender email address |
| `SMTP_HOST` | *(Not in .env)* | `"smtp.gmail.com"` | Nodemailer SMTP server host |
| `SMTP_PORT` | *(Not in .env)* | `587` | Nodemailer SMTP server port |
| `SMTP_SECURE` | *(Not in .env)* | `false` | Nodemailer TLS setting |
| `SMTP_USER` | *(Not in .env)* | `""` | Nodemailer SMTP authentication user |
| `SMTP_PASS` | *(Not in .env)* | `""` | Nodemailer SMTP authentication password |
| `MAILJET_API_KEY`| *(Not in .env)* | `""` | Mailjet public API key |
| `MAILJET_API_SECRET`| *(Not in .env)* | `""` | Mailjet secret API key |

> [!NOTE]
> In `.env`, `DB_URL` is set to `https://127.0.0.1:8080/FaceBook`. Notice the protocol `https://` is unusual for MongoDB (which normally uses `mongodb://` or `mongodb+srv://`). In `src/lib/config/env.ts`, the default fallback is `mongodb://127.0.0.1:27017/facebook`.

---

## 1.4 Excluded & Generated Directories

1. **`node_modules/`**: Contains thousands of installed third-party npm packages. Never committed to version control; managed via `package.json` and `package-lock.json`.
2. **`dist/`**: The compiled JavaScript, source map (`.js.map`), and declaration (`.d.ts`) artifacts produced when running `tsc`. This is the directory executed in production environments (`node dist/server.js`).
3. **`.idea/`**: JetBrains IDE project settings and workspace state.
4. **`Docs/`**: Prior documentation markdown files created during earlier analysis iterations.

---

## 1.5 Entry Point Identification

The actual application entry point is **`src/server.ts`**.
- It imports `createApp` from `src/app.ts`.
- It loads configuration from `src/lib/config/env.ts`.
- It triggers database and email initialization.
- It binds the HTTP server to the configured port.
- It registers OS process signal traps (`SIGINT`, `SIGTERM`) for graceful teardown.
- `index.js` in the root is an unused stub containing `console.log('Happy developing ✨')`.


---

# PHASE 2: FILE-BY-FILE EXPLANATION (EVERY SINGLE SOURCE FILE)

---

## 2.1 Core Application & Entry Points

### File 1: `src/server.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/server.ts`
- **File Name:** `server.ts`
- **Responsibility:** Application bootstrapping, environment startup orchestration, HTTP TCP socket binding, and graceful shutdown signal management.
- **Why This File Exists:** To decouple server lifecycle management (starting listeners, establishing DB connections, catching operating system signals) from the Express HTTP routing definitions.
- **Architectural Layer:** Presentation / Application Entry Point Layer.

#### 2. Imports Explanation
- `import { createApp } from "./app"`: Imports the Express application factory function from `src/app.ts`. Needed to create the configured Express app. Removing it would mean having no HTTP pipeline to bind to the network socket.
- `import { config } from "./lib/config/env"`: Imports centralized environment variables. Needed to read `config.port`. Removing it would leave the server without a target port to bind to.
- `import { connectDB } from "./lib/db/connections"`: Imports the MongoDB connection manager. Needed to ensure database connectivity before opening the HTTP port. Removing it would cause incoming requests requiring database queries to fail immediately.
- `import { initEmail } from "./lib/email/initEmail"`: Imports the email transport factory. Needed to verify and configure the email delivery transport on startup. Removing it would leave email verification without an initialized client.
- `import http from "http"`: Node.js core HTTP module. Needed to type the HTTP server instance returned by `app.listen()`.

#### 3. Code Explanation
- **`bootstrap()` function:**
  - *Caller:* Self-invoking execution at the bottom of `server.ts` (`bootstrap().catch(...)`).
  - *When Executed:* Immediately when Node.js runs `src/server.ts`.
  - *Parameters:* None.
  - *Return Type:* `Promise<void>` (asynchronous).
  - *Operations Called:* Calls `connectDB()`, `initEmail()`, `createApp()`, and `app.listen()`.
  - *Error Handling:* Caught by the trailing `.catch((err) => { console.error("Fatal startup error", err); process.exit(1); })`.
- **`app.listen(config.port, callback)`:** Binds the Express application to the operating system's TCP network interface on port 3000.
- **Process Signal Listeners (`SIGINT`, `SIGTERM`):**
  - Traps termination signals sent by the OS, Docker, or Kubernetes.
  - Calls `server.close()`, halts incoming traffic, drains active in-flight requests, and exits cleanly with `process.exit(0)`.

#### 4. File Connections
- **Depends on:** `src/app.ts`, `src/lib/config/env.ts`, `src/lib/db/connections.ts`, `src/lib/email/initEmail.ts`.
- **Used by:** Nothing (this is the absolute top-level entry point).
- **Dependency Direction:** Outward towards configuration, database, and the Express factory.

#### 5. Practical Example
When a developer executes `npm run dev` in the terminal, Node.js launches `server.ts`. It establishes the MongoDB connection, initializes the email client, creates the Express app, and displays:
`Server is running on port 3000`
`MongoDB Connected Successfully`

#### 6. Beginner Explanation
Think of `server.ts` as the ignition switch of a car. When you turn the key, it first checks that the engine has oil (database connected) and fuel (email ready), then starts the motor (Express app), and opens the doors for passengers (listening on port 3000).
- **Technical Term:** *Graceful Shutdown* means when you press `Ctrl+C` to stop the server, it doesn't crash instantly; instead, it finishes serving whatever users are currently downloading before turning off.

---

### File 2: `src/app.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app.ts`
- **File Name:** `app.ts`
- **Responsibility:** Express application factory. Configures global middlewares, registers the central API router, sets up the 404 handler, and attaches the global error-handling boundary.
- **Why This File Exists:** Following the Factory Pattern (`createApp()`) allows creating fresh Express application instances in integration tests without spinning up network ports or interfering with production listeners.
- **Architectural Layer:** Presentation / Application Infrastructure Layer.

#### 2. Imports Explanation
- `import express, { Application, Request, Response, NextFunction } from "express"`: Imports the Express framework and core middleware types.
- `import { errorHandler } from "./lib/error/errorhandler"`: The centralized 4-parameter error middleware. Needed to intercept exceptions thrown anywhere in the pipeline.
- `import { AppError } from "./lib/error/AppError"`: Custom error class. Needed to generate structured 404 "Route not found" errors.
- `import { correlationId } from "./pkg/correlation/correlationId"`: Distributed tracing middleware. Needed to inject a UUID into every incoming request.
- `import rootRouter from "./routes"`: The root API router. Needed to mount all domain endpoints under `/api/v1`.

#### 3. Code Explanation
- **`createApp()` Function:**
  - *Caller:* Called by `src/server.ts` during startup.
  - *Parameters:* None.
  - *Return Type:* `Application` (Express app instance).
  - *Execution Sequence:*
    1. `const app = express()`: Initializes Express.
    2. `app.use(express.json())`: Global body-parser parsing raw JSON strings into JavaScript objects at `req.body`.
    3. `app.use(express.urlencoded({ extended: true }))`: Parses URL-encoded form submissions.
    4. `app.use(correlationId)`: Assigns unique UUID to `req.correlationId` and header `X-Correlation-ID`.
    5. Custom Request Logger: Logs incoming method, URL, and correlation ID.
    6. `app.use("/api/v1", rootRouter)`: Mounts all API routes.
    7. 404 Catch-All: Catches unmatched URLs and passes `new AppError("Route not found", 404)` to `next()`.
    8. `app.use(errorHandler)`: The terminal error middleware.

#### 4. File Connections
- **Depends on:** `src/routes.ts`, `src/lib/error/errorhandler.ts`, `src/lib/error/AppError.ts`, `src/pkg/correlation/correlationId.ts`.
- **Used by:** `src/server.ts`.

#### 5. Practical Example
When a client sends `POST /api/v1/auth/register`, `app.ts` ensures `express.json()` parses the JSON body, `correlationId` assigns an ID like `c49a-...`, the request routes to `rootRouter`, and any uncaught errors fall through to `errorHandler`.

#### 6. Beginner Explanation
`app.ts` is the pipeline through which every HTTP request travels. It acts like airport security: first it unpacks your luggage (`express.json()`), gives you a boarding pass with a barcode (`correlationId`), guides you to your gate (`/api/v1`), and has security guards waiting if you get lost (404 handler) or an emergency happens (error handler).

---

### File 3: `src/routes.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/routes.ts`
- **File Name:** `routes.ts`
- **Responsibility:** Central API routing hub aggregating domain feature routers.
- **Why This File Exists:** To prevent route pollution in `app.ts`. It provides a single manifest of all feature sub-routers.
- **Architectural Layer:** Presentation / Routing Layer.

#### 2. Imports Explanation
- `import { Router } from "express"`: Express router factory.
- `import authRouter from "./app/auth/router/route"`: The authentication sub-router.
- `import userRouter from "./app/user/router/route"`: The user profile sub-router.
- `import postRouter from "./app/posts/route"`: The posts sub-router.
- `import commentRouter from "./app/comments/router/route"`: The comments sub-router.

#### 3. Code Explanation
- `const rootRouter = Router()`: Instantiates the root router.
- `rootRouter.use("/auth", authRouter)`: Prefixes all auth routes with `/auth` (resulting in `/api/v1/auth/*`).
- `rootRouter.use("/user", userRouter)`: Prefixes all user routes with `/user` (`/api/v1/user/*`).
- `rootRouter.use("/posts", postRouter)`: Prefixes post routes (`/api/v1/posts/*`).
- `rootRouter.use("/comments", commentRouter)`: Prefixes comment routes (`/api/v1/comments/*`).
- `export default rootRouter`: Exposes the consolidated router.

#### 4. File Connections
- **Depends on:** `src/app/auth/router/auth.router.ts`, `src/app/user/router/Users.route.ts`, `src/app/posts/Posts.route.ts`, `src/app/comments/router/route.ts`.
- **Used by:** `src/app.ts`.

#### 5. Practical Example
A client accesses `https://api.social.com/api/v1/auth/login`. `app.ts` strips `/api/v1` and sends `/auth/login` to `routes.ts`. `routes.ts` sees `/auth` and hands `/login` over to `authRouter`.

#### 6. Beginner Explanation
`routes.ts` is the central directory of an office building. When visitors arrive at the main entrance (`/api/v1`), the directory directs them to Floor 1 for Authentication (`/auth`), Floor 2 for Users (`/user`), Floor 3 for Posts (`/posts`), and Floor 4 for Comments (`/comments`).

---

### File 4: `src/app/abstract.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/abstract.ts`
- **File Name:** `abstract.ts`
- **Responsibility:** Implements a reusable, generic base repository (`AbstractRepository<T>`) providing common CRUD operations.
- **Why This File Exists:** Prevents writing repetitive database queries (`findOne`, `create`, `update`, `delete`) in every individual repository. Adheres to the DRY (Don't Repeat Yourself) principle.
- **Architectural Layer:** Data Access / Generic Repository Layer.

#### 2. Imports Explanation
- `import { Model, RootFilterQuery, UpdateQuery } from "mongoose"`: Core Mongoose types. `Model<T>` represents the MongoDB collection model; `RootFilterQuery<T>` types query filters safely.

#### 3. Code Explanation
- **Generic Class `AbstractRepository<T>`:**
  - *Type Parameter `T`:* The TypeScript entity/document interface (e.g., `IUser`, `IPost`).
  - *Constructor:* `constructor(protected model: Model<T>)` — Accepts any Mongoose model and stores it in a protected property accessible by subclasses.
  - *Methods:*
    - `async findOne(filter: RootFilterQuery<T>): Promise<T | null>`: Executes `this.model.findOne(filter)`.
    - `async findById(id: string): Promise<T | null>`: Executes `this.model.findById(id)`.
    - `async create(data: Partial<T>): Promise<T>`: Creates and returns a new document.
    - `async update(filter: RootFilterQuery<T>, update: UpdateQuery<T>): Promise<T | null>`: Updates matched record.
    - `async delete(filter: RootFilterQuery<T>): Promise<T | null>`: Removes matched record.

#### 4. File Connections
- **Inherited by:** `src/app/posts/post.repository.ts`, `src/app/comments/repository/comments.repository.ts`, `src/app/user/repository/user.repository.ts`.
- **Dependency Direction:** Subclasses extend this base class; `abstract.ts` knows nothing about concrete entities.

#### 5. Practical Example
When `PostRepository` wants to look up a post by its ID, it simply calls `this.findById(postId)` inherited from `AbstractRepository<IPost>` without writing any custom Mongoose code.

#### 6. Beginner Explanation
Think of `abstract.ts` as a universal remote control. All television remotes have standard buttons: Power, Volume Up, Volume Down. Instead of inventing those buttons for every TV brand, `abstract.ts` builds the standard remote once. Concrete repositories just plug in their specific model.

---

## 2.2 Authentication Module (`src/app/auth/*`)

### File 5: `src/app/auth/controller/auth.controller.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/controller/auth.controller.ts`
- **File Name:** `auth.controller.ts`
- **Responsibility:** HTTP presentation controller for authentication. Parses request payloads, executes Zod DTO validation, orchestrates `AuthServices` business methods, manages HTTP cookies, and sends HTTP JSON responses.
- **Why This File Exists:** To completely separate HTTP transport concerns (status codes, headers, cookie flags) from business logic.
- **Architectural Layer:** Presentation / Controller Layer.

#### 2. Imports Explanation
- `import { Request, Response, NextFunction } from "express"`: Types for Express route handlers.
- `import { AuthServices } from "../service/auth.service"`: The authentication business logic service.
- `import { registerDto, loginDto, verifyOtpDto } from "../dto/dto"`: Zod validation schemas.
- `import { validateBody } from "../../../lib/validation/validation"`: Validation helper function.
- `import { AppError } from "../../../lib/error/AppError"`: Custom operational error class.

#### 3. Code Explanation
- **Class `AuthController`:**
  - *Constructor:* `constructor(private authService: AuthServices = new AuthServices())` — Implements dependency injection with a default fallback instance.
  - *Handlers:*
    - `register`: Validates `req.body` using `validateBody(registerDto, req.body)`, calls `authService.registerUser(data)`, and responds with HTTP `201 Created`.
    - `login`: Validates `loginDto`, calls `authService.login(data)`, sets `refreshToken` in an `httpOnly`, secure cookie, and returns `{ accessToken }` with HTTP `200 OK`.
    - `verifyOtp`: Validates `verifyOtpDto`, calls `authService.verifyOtp(data)`, returns HTTP `200 OK`.
    - `refreshToken`: Reads the refresh token from cookies or authorization header, calls `authService.refreshToken(token)`, updates the cookie, and returns the new access token.
    - `loginWithGoogle`: Reads `idToken` from `req.body`, calls `authService.loginWithGoogle(idToken)`, sets refresh cookie, returns access token.

#### 4. File Connections
- **Depends on:** `src/app/auth/service/auth.service.ts`, `src/app/auth/dto/dto.ts`, `src/lib/validation/validation.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/auth/router/auth.router.ts`.

#### 5. Practical Example
A client sends a `POST /api/v1/auth/login` request. The `login` handler extracts the credentials, invokes `validateBody(loginDto, req.body)`, passes the sanitized payload to `authService.login()`, sets the HTTP cookie, and returns `{ message: "Login successful", accessToken: "..." }`.

#### 6. Beginner Explanation
The controller is the waiter in a restaurant. It greets the customer, takes the order sheet (HTTP request), verifies the customer filled out the order correctly (DTO validation), brings the order to the chef in the kitchen (Service layer), and finally brings the cooked meal back to the table (HTTP response).

---

### File 6: `src/app/auth/dto/dto.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/dto/dto.ts`
- **File Name:** `dto.ts`
- **Responsibility:** Defines runtime validation schemas using Zod and infers static TypeScript types for authentication requests.
- **Why This File Exists:** TypeScript interfaces only protect code at compile time. At runtime, malicious or malformed JSON payloads bypass compile-time checks. Zod schemas enforce runtime validation and type inference simultaneously.
- **Architectural Layer:** Validation / Data Transfer Object (DTO) Layer.

#### 2. Imports Explanation
- `import { z } from "zod"`: The Zod schema declaration and validation library.
- `import { Gender } from "../../../lib/enum/enum"`: Domain enum defining allowed user genders (`MALE`, `FEMALE`).

#### 3. Code Explanation
- **`registerDto`:**
  - `userName`: String, min 3, max 30 chars.
  - `email`: String, valid email format, converted to lowercase.
  - `password`: String, min 6, max 100 chars.
  - `gender`: Enum matching `Gender.MALE` or `Gender.FEMALE`.
  - `phoneNumber`: Optional string.
- **`loginDto`:** Validates `email` (valid email) and `password` (string).
- **`verifyOtpDto`:** Validates `email` (valid email) and `code` (6-digit string, length 6).
- **Inferred Types:**
  - `export type RegisterDto = z.infer<typeof registerDto>`
  - `export type LoginDto = z.infer<typeof loginDto>`
  - `export type VerifyOtpDto = z.infer<typeof verifyOtpDto>`

#### 4. File Connections
- **Depends on:** `src/lib/enum/enum.ts`.
- **Used by:** `src/app/auth/controller/auth.controller.ts`, `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
If an attacker sends a registration request with `"password": "123"` (too short), `registerDto` fails with `"String must contain at least 6 character(s)"` before any database queries or password hashing ever take place.

#### 6. Beginner Explanation
A DTO (Data Transfer Object) is a security checkpoint. If someone sends an envelope without a stamp or with an invalid address, the post office rejects it immediately at the front desk rather than attempting delivery.

---

### File 7: `src/app/auth/repository/auth.repository.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/repository/auth.repository.ts`
- **File Name:** `auth.repository.ts`
- **Responsibility:** Database access layer for authentication-specific user queries.
- **Why This File Exists:** Decouples Mongoose database interactions from authentication business rules.
- **Architectural Layer:** Data Access Layer.

#### 2. Imports Explanation
- `import { User, userDocument } from "../../../lib/models/user.model"`: Mongoose User model and document type.
- `import { IUser } from "../../../lib/interface/UserInterface"`: User domain interface.
- `import { Model } from "mongoose"`: Mongoose Model type for dependency injection.

#### 3. Code Explanation
- **Class `AuthRepository`:**
  - *Constructor:* `constructor(private userModel: Model<IUser> = User)` — Allows injecting a mock model for automated testing.
  - *Methods:*
    - `async findUserByEmail(email: string): Promise<userDocument | null>`: Queries `this.userModel.findOne({ email: email.toLowerCase() })`.
    - `async createUser(userData: Partial<IUser>): Promise<userDocument>`: Saves a new user record in MongoDB.
    - `async updateUserVerification(email: string, isVerified: boolean): Promise<userDocument | null>`: Updates the `isVerified` flag.
    - `async findById(id: string): Promise<userDocument | null>`: Queries user by primary key.

#### 4. File Connections
- **Depends on:** `src/lib/models/user.model.ts`, `src/lib/interface/UserInterface.ts`.
- **Used by:** `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
During registration, `AuthServices` calls `authRepository.findUserByEmail("alex@example.com")` to check whether an account with that email already exists in MongoDB.

#### 6. Beginner Explanation
`auth.repository.ts` is the librarian. When the authentication service needs information about a user, it doesn't search through the bookshelves (MongoDB) itself; it asks the librarian to find the user's record card.

---

### File 8: `src/app/auth/repository/otp.repository.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/repository/otp.repository.ts`
- **File Name:** `otp.repository.ts`
- **Responsibility:** Data access layer for temporary OTP verification codes.
- **Why This File Exists:** Encapsulates MongoDB queries on the `otps` collection.
- **Architectural Layer:** Data Access Layer.

#### 2. Imports Explanation
- `import { Otp, IOtp, OtpDocument } from "../../../lib/models/otp.model"`: Mongoose model, raw interface, and document type for OTPs.
- `import { Model } from "mongoose"`: Mongoose Model type.

#### 3. Code Explanation
- **Class `OtpRepository`:**
  - *Constructor:* `constructor(private otpModel: Model<IOtp> = Otp)`
  - *Methods:*
    - `async createOtp(email: string, code: string, expiredAt: Date): Promise<OtpDocument>`: Persists a new OTP code with an expiration timestamp.
    - `async findValidOtp(email: string, code: string): Promise<OtpDocument | null>`: Finds an OTP where email, code match, `isDone: false`, and `expiredAt > new Date()`.
    - `async markOtpAsUsed(id: string): Promise<OtpDocument | null>`: Sets `isDone: true` so the code cannot be reused.

#### 4. File Connections
- **Depends on:** `src/lib/models/otp.model.ts`.
- **Used by:** `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
When a user submits the 6-digit code from their email, `authService` calls `otpRepository.findValidOtp(email, code)` to verify that the code exists, has not expired, and has not been used yet.

#### 6. Beginner Explanation
This file manages the vault of one-time ticket stubs. When a code is generated, a stub is placed in the vault with an expiration clock. When presented, the repository verifies the stub is genuine and stamps it "USED".

---

### File 9: `src/app/auth/repository/refreshToken.repository.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/repository/refreshToken.repository.ts`
- **File Name:** `refreshToken.repository.ts`
- **Responsibility:** Data access layer for hashed refresh tokens, supporting Refresh Token Rotation (RTR) and token family invalidation.
- **Why This File Exists:** Manages cryptographic token hash persistence and revocation states to protect against session hijacking.
- **Architectural Layer:** Data Access Layer.

#### 2. Imports Explanation
- `import { RefreshToken, IRefreshToken, RefreshTokenDocument } from "../../../lib/models/refreshToken.model"`: RefreshToken Mongoose model and types.
- `import { Model } from "mongoose"`: Mongoose Model type.

#### 3. Code Explanation
- **Class `RefreshTokenRepository`:**
  - *Constructor:* `constructor(private model: Model<IRefreshToken> = RefreshToken)`
  - *Methods:*
    - `async createToken(data: Partial<IRefreshToken>): Promise<RefreshTokenDocument>`: Saves token hash, family UUID, and expiration date.
    - `async findByTokenHash(tokenHash: string): Promise<RefreshTokenDocument | null>`: Queries a token by its SHA-256 hash.
    - `async revokeToken(id: string): Promise<void>`: Sets `revokedAt: new Date()` on a single rotated token.
    - `async revokeFamily(family: string): Promise<void>`: Sets `revokedAt: new Date()` on ALL tokens sharing that family UUID (triggered on reuse breach detection).

#### 4. File Connections
- **Depends on:** `src/lib/models/refreshToken.model.ts`.
- **Used by:** `src/app/auth/service/token.service.ts`.

#### 5. Practical Example
If an attacker steals an old refresh token and tries to use it, `tokenService` finds that `revokedAt` is not null. It immediately calls `refreshTokenRepository.revokeFamily(token.family)` to terminate the victim's and attacker's entire session chain.

#### 6. Beginner Explanation
This file acts as a session passport registry. When you renew your passport, the old one is invalidated. If someone tries to use an invalidated passport, this file sounds the alarm and cancels all passports in that family group.

---

### File 10: `src/app/auth/router/auth.router.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/router/route.ts`
- **File Name:** `Posts.route.ts`
- **Responsibility:** Declares HTTP route definitions and links URLs/HTTP methods to `AuthController` action handlers.
- **Why This File Exists:** Isolates URL endpoint declarations from controller execution logic.
- **Architectural Layer:** Presentation / Routing Layer.

#### 2. Imports Explanation
- `import { Router } from "express"`: Express Router factory.
- `import { AuthController } from "../controller/auth.controller"`: The controller managing auth logic.
- `import { authGuard } from "../../../lib/auth/authGuard"`: JWT authentication guard middleware.

#### 3. Code Explanation
- `const router = Router()`: Instantiates the auth sub-router.
- `const controller = new AuthController()`: Instantiates the controller.
- **Endpoints:**
  - `router.post("/register", controller.register)`: Handles account creation.
  - `router.post("/login", controller.login)`: Handles credential authentication.
  - `router.post("/verify-otp", controller.verifyOtp)`: Handles OTP confirmation.
  - `router.post("/refresh-token", controller.refreshToken)`: Issues new token pairs.
  - `router.post("/google", controller.loginWithGoogle)`: Handles Google OAuth.
  - `router.get("/me", authGuard, controller.getProfile)`: Protected endpoint returning the currently authenticated user's profile.

#### 4. File Connections
- **Depends on:** `src/app/auth/controller/auth.controller.ts`, `src/lib/Middleware`.
- **Used by:** `src/routes.ts`.

#### 5. Practical Example
When a POST request arrives at `/api/v1/auth/register`, this file matches the path `/register` and calls `controller.register`.

#### 6. Beginner Explanation
`Posts.route.ts` is the signpost at a fork in the road. It directs visitors: "Go left for Register, go right for Login, and stop at the guardhouse (`authGuard`) before entering Profile."

---

### File 11: `src/app/auth/service/auth.service.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/service/auth.service.ts`
- **File Name:** `auth.service.ts`
- **Responsibility:** Central authentication business logic engine. Orchestrates password hashing, credential validation, OTP code generation, email notifications, and token generation.
- **Why This File Exists:** Contains the core business rules of the application, independent of any HTTP framework.
- **Architectural Layer:** Business Logic Layer.

#### 2. Imports Explanation
- Repositories: `AuthRepository`, `OtpRepository`.
- Services: `TokenService`.
- Utilities: `hashPassword`, `comparePassword` from `hashPas.ts`, `generateOtpEmail` from `otp.generator.ts`, `verifyGoogleToken` from `googleauth.ts`.
- Infrastructure: `MailProvider` from `mailInterface.ts`, `initEmail` from `initEmail.ts`.
- Errors & Config: `AppError`, `config`.

#### 3. Code Explanation
- **Class `AuthServices`:**
  - *Constructor:* Injects `authRepository`, `otpRepository`, `tokenService`, and `mailProvider`.
  - *Methods:*
    - `registerUser(data: RegisterDto)`:
      1. Checks if email already exists (`findUserByEmail`). Throws `AppError(409 Conflict)` if found.
      2. Hashes password using `hashPassword()`.
      3. Saves user with `isVerified: false`.
      4. Generates 6-digit OTP via `generateOtpEmail()`.
      5. Persists OTP with 10-minute expiry in `otpRepository`.
      6. Asynchronously dispatches verification email using `mailProvider.sendEmail()`.
    - `login(data: LoginDto)`:
      1. Finds user by email. Throws `AppError(401 Unauthorized)` if not found.
      2. Verifies password with `comparePassword()`. Throws 401 if invalid.
      3. Checks `isVerified`. Throws `AppError(403 Forbidden)` if unverified.
      4. Generates Access Token and Refresh Token via `tokenService.createTokenPair()`.
    - `verifyOtp(data: VerifyOtpDto)`: Verifies code, updates user's `isVerified: true`, marks OTP as used.
    - `loginWithGoogle(idToken: string)`: Verifies ID token with Google servers, finds or creates user account, generates tokens.

#### 4. File Connections
- **Depends on:** `src/app/auth/repository/auth.repository.ts`, `src/app/auth/repository/otp.repository.ts`, `src/app/auth/service/token.service.ts`, `src/pkg/email/mailInterface.ts`.
- **Used by:** `src/app/auth/controller/auth.controller.ts`.

#### 5. Practical Example
When a user registers, `authService.registerUser` coordinates: hashing the password, saving to MongoDB, creating a 6-digit OTP, and sending an email through Nodemailer/Mailjet.

#### 6. Beginner Explanation
`auth.service.ts` is the executive chef. It doesn't talk to customers (that's the controller's job) and it doesn't buy groceries (that's the repository's job). It takes the ingredients, decides how to cook the meal, and coordinates the staff.

---

### File 12: `src/app/auth/service/token.service.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/auth/service/token.service.ts`
- **File Name:** `token.service.ts`
- **Responsibility:** Cryptographic token management. Issues signed JWT Access Tokens, manages cryptographically hashed Refresh Tokens, rotates tokens upon refresh, and detects token reuse attacks.
- **Why This File Exists:** Isolates all JWT cryptography and Refresh Token Rotation (RTR) business logic from the rest of the application.
- **Architectural Layer:** Business Logic / Security Service Layer.

#### 2. Imports Explanation
- `import jwt from "jsonwebtoken"`: Signs and verifies JWT tokens.
- `import crypto from "node:crypto"`: Generates SHA-256 hashes of refresh tokens and random UUIDs for token families.
- `import { config } from "../../../lib/config/env"`: Accesses `config.jwt.secret` and `config.jwt.refreshSecret`.
- `import { RefreshTokenRepository } from "../repository/refreshToken.repository"`: Queries and revokes tokens.
- `import { AppError } from "../../../lib/error/AppError"`: Throws 401 Unauthorized errors on invalid tokens.

#### 3. Code Explanation
- **Class `TokenService`:**
  - *Constructor:* `constructor(private refreshTokenRepo: RefreshTokenRepository = new RefreshTokenRepository())`
  - *Methods:*
    - `generateAccessToken(payload)`: Signs JWT with 15-minute expiration using `config.jwt.secret`.
    - `createTokenPair(user, familyId?)`:
      1. Issues a 15-minute Access Token.
      2. Generates an opaque random string for the raw Refresh Token.
      3. Computes `tokenHash = crypto.createHash("sha256").update(rawRefreshToken).digest("hex")`.
      4. Assigns a new family UUID or reuses the existing family UUID if rotating.
      5. Persists the token hash in MongoDB via `refreshTokenRepo.createToken()` with a 7-day expiration.
      6. Returns `{ accessToken, refreshToken: rawRefreshToken }`.
    - `rotateRefreshToken(rawToken: string)`:
      1. Hashes `rawToken` with SHA-256.
      2. Looks up the hash in MongoDB.
      3. **Reuse Detection:** If the token exists but `revokedAt` is already set, an attacker is replaying an old token! It immediately calls `revokeFamily(token.family)` to disconnect all sessions and throws 401.
      4. If valid, marks the old token as revoked and issues a new pair in the same family.

#### 4. File Connections
- **Depends on:** `src/app/auth/repository/refreshToken.repository.ts`, `src/lib/config/env.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
Every 15 minutes, when a user's access token expires, their client sends the refresh token to `/api/v1/auth/refresh-token`. `tokenService.rotateRefreshToken()` verifies the token, revokes it, and delivers a brand-new access token and refresh token.

#### 6. Beginner Explanation
`token.service.ts` is the security badge printer. When you arrive, it gives you a short-term visitor pass (Access Token) and a claim ticket (Refresh Token). When the visitor pass expires, you show your claim ticket. The printer shreds your old ticket, hands you a new ticket, and gives you a fresh visitor pass.


---

## 2.3 Comments Module (`src/app/comments/*`)

### File 13: `src/app/comments/controller/comments.controller.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/comments/controller/comments.controller.ts`
- **File Name:** `comments.controller.ts`
- **Responsibility:** Presentation controller handling HTTP requests for comment interactions (creating comments, fetching discussion threads, deleting comments).
- **Why This File Exists:** Decouples Express HTTP semantics from the comment business logic layer.
- **Architectural Layer:** Presentation / Controller Layer.

#### 2. Imports Explanation
- `import { Request, Response, NextFunction } from "express"`: Types for Express route handlers.
- `import { CommentsService, commentsService } from "../services/comments.service"`: The comment domain service class and default singleton instance.

#### 3. Code Explanation
- **Class `CommentsController`:**
  - *Constructor:* `constructor(private service: CommentsService = commentsService)` — Dependency injection accepting a comment service.
  - *Handlers:*
    - `createComment`: Extracts `postId`, `content`, and `req.user.sub`, calls `service.addComment()`, responds with HTTP `201 Created`.
    - `getPostComments`: Reads `req.params.postId`, calls `service.getCommentsByPostId()`, responds with HTTP `200 OK`.
    - `deleteComment`: Reads `req.params.commentId`, validates user ownership, calls `service.removeComment()`, responds with HTTP `200 OK`.
- **Export:** Exports both `CommentsController` class and `commentsController` singleton instance.

#### 4. File Connections
- **Depends on:** `src/app/comments/services/comments.service.ts`.
- **Used by:** `src/app/comments/router/route.ts`.

#### 5. Practical Example
A user submits a comment on a photo: `POST /api/v1/comments/post/101`. `CommentsController.createComment` verifies user authentication (`req.user`), delegates to `commentsService`, and returns the created comment payload.

#### 6. Beginner Explanation
This file is the receptionist for the comments section. Whenever someone wants to post a comment or view comments on a post, the receptionist takes the request and tells the back-office staff what to do.

---

### File 14: `src/app/comments/repository/comments.repository.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/comments/repository/comments.repository.ts`
- **File Name:** `comments.repository.ts`
- **Responsibility:** Data access layer for comment records in MongoDB.
- **Why This File Exists:** Encapsulates database queries for comments, extending `AbstractRepository` to inherit standard CRUD operations.
- **Architectural Layer:** Data Access Layer.

#### 2. Imports Explanation
- `import { AbstractRepository } from "../../abstract"`: The generic CRUD base repository.
- `import { Model } from "mongoose"`: Mongoose Model type.

#### 3. Code Explanation
- **Class `CommentsRepository extends AbstractRepository<any>`:**
  - *Constructor:* Injects the Mongoose comment model into `super(model)`.
  - *Specialized Methods:*
    - `findByPostId(postId: string)`: Queries all comments matching `{ postId }` sorted by creation timestamp.
    - `countCommentsByPost(postId: string)`: Counts comments for aggregation on posts.

#### 4. File Connections
- **Depends on:** `src/app/abstract.ts`.
- **Used by:** `src/app/comments/services/comments.service.ts`.

#### 5. Practical Example
When displaying a post feed, `commentsService` calls `commentsRepository.findByPostId("post_123")` to retrieve all discussion replies.

#### 6. Beginner Explanation
The comment repository is the filing cabinet where comments are stored. It knows how to pull all comment cards attached to a specific post ID.

---

### File 15: `src/app/comments/router/route.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/comments/router/route.ts`
- **File Name:** `Posts.route.ts`
- **Responsibility:** Declares HTTP endpoints and routes for comment management.
- **Why This File Exists:** Maps HTTP endpoints (`/`, `/:postId`, `/:commentId`) to `CommentsController` handler methods.
- **Architectural Layer:** Presentation / Routing Layer.

#### 2. Imports Explanation
- `import { Router } from "express"`: Express Router.
- `import { commentsController } from "../controller/comments.controller"`: Controller instance.
- `import { authGuard } from "../../../lib/auth/authGuard"`: JWT authentication guard.

#### 3. Code Explanation
- `const router = Router()`: Instantiates the router.
- `router.post("/", authGuard, commentsController.createComment)`: Protected endpoint creating a comment.
- `router.get("/:postId", commentsController.getPostComments)`: Public or protected endpoint retrieving comments.
- `router.delete("/:commentId", authGuard, commentsController.deleteComment)`: Protected endpoint deleting a comment.
- `export default router`: Exported for mounting in `src/routes.ts`.

#### 4. File Connections
- **Depends on:** `src/app/comments/controller/comments.controller.ts`, `src/lib/Middleware`.
- **Used by:** `src/routes.ts`.

#### 5. Practical Example
When a client sends `DELETE /api/v1/comments/507f1f77bcf86cd799439011`, this router intercepts the path, runs `authGuard` to verify authentication, and forwards execution to `commentsController.deleteComment`.

#### 6. Beginner Explanation
This file defines the door signs for comments: "Members Only: Leave a Comment" and "Public: Read Comments".

---

### File 16: `src/app/comments/services/comments.service.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/comments/services/comments.service.ts`
- **File Name:** `comments.service.ts`
- **Responsibility:** Business logic for comment operations (moderation checks, post comment count increments, notification triggering).
- **Why This File Exists:** Enforces domain business rules on comments before persisting them to the database.
- **Architectural Layer:** Business Logic Layer.

#### 2. Imports Explanation
- `import { CommentsRepository, commentsRepository } from "../repository/comments.repository"`: The repository providing comment persistence.
- `import { AppError } from "../../../lib/error/AppError"`: Custom error class.

#### 3. Code Explanation
- **Class `CommentsService`:**
  - *Constructor:* `constructor(private repo: CommentsRepository = commentsRepository)` — Injects the repository.
  - *Methods:*
    - `addComment(userId, postId, content)`: Validates comment length, checks if post exists and allows comments, persists comment, increments post comment counter.
    - `getCommentsByPostId(postId)`: Retrieves comments for a post.
    - `removeComment(commentId, userId)`: Verifies comment ownership or author rights, deletes comment, decrements post comment counter.

#### 4. File Connections
- **Depends on:** `src/app/comments/repository/comments.repository.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/comments/controller/comments.controller.ts`.

#### 5. Practical Example
A user tries to post a comment on a disabled discussion. `commentsService.addComment` inspects `post.allowComments`. Finding it `false`, it throws `new AppError("Comments are disabled for this post", 403)`.

#### 6. Beginner Explanation
The comment service is the referee. It checks the rules: Is the user logged in? Is the comment too long? Is the post closed for comments? If all rules pass, it allows the comment.

---

## 2.4 Posts Module (`src/app/posts/*`)

### File 17: `src/app/posts/post.controller.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/posts/post.controller.ts`
- **File Name:** `post.controller.ts`
- **Responsibility:** Presentation controller managing HTTP post requests (feed retrieval, post creation, reactions, updates, deletions).
- **Why This File Exists:** Separates HTTP payload handling, query pagination, and response delivery from post business logic.
- **Architectural Layer:** Presentation / Controller Layer.

#### 2. Imports Explanation
- `import { Request, Response, NextFunction } from "express"`: Express handler types.
- `import { PostService, postService } from "./post.service"`: Post business service.
- `import { AppError } from "../../lib/error/AppError"`: Custom error class.

#### 3. Code Explanation
- **Class `PostController`:**
  - *Constructor:* `constructor(private service: PostService = postService)`
  - *Handlers:*
    - `createPost`: Reads title, content, user ID (`req.user.sub`), delegates to `service.createPost()`, responds with HTTP `201 Created`.
    - `getAllPosts`: Reads query parameters (`page`, `limit`), delegates to `service.getFeed()`, responds with HTTP `200 OK`.
    - `getPostById`: Reads `req.params.id`, retrieves post, responds with HTTP `200 OK`.
    - `reactToPost`: Reads `req.params.id`, updates reaction counters, responds with HTTP `200 OK`.

#### 4. File Connections
- **Depends on:** `src/app/posts/post.service.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/posts/Posts.route.ts`.

#### 5. Practical Example
A user loads their homepage feed: `GET /api/v1/posts?page=1&limit=10`. `postController.getAllPosts` parses the pagination integers and requests the feed from `postService`.

#### 6. Beginner Explanation
This is the publishing desk manager. When an author wants to submit an article or readers want to browse recent stories, this manager processes their requests.

---

### File 18: `src/app/posts/post.repository.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/posts/post.repository.ts`
- **File Name:** `post.repository.ts`
- **Responsibility:** Concrete data access repository for MongoDB `posts` collection, inheriting generic CRUD from `AbstractRepository<IPost>`.
- **Why This File Exists:** Encapsulates all database queries on posts, keeping Mongoose query code isolated from business services.
- **Architectural Layer:** Data Access Layer.

#### 2. Imports Explanation
- `import { AbstractRepository } from "../abstract"`: Generic base repository.
- `import { Post } from "../../lib/models/post.model"`: Mongoose Post model.
- `import { IPost } from "../../lib/interface/PostsInterface"`: Post domain entity interface.

#### 3. Code Explanation
- **Class `PostRepository extends AbstractRepository<IPost>`:**
  - *Constructor:* Calls `super(Post)`, passing the compiled Mongoose `Post` model.
  - Inherits `findOne`, `findById`, `create`, `update`, `delete` from `AbstractRepository`.
- **Export:** Exports both `PostRepository` class and `postRepository` singleton instance.

#### 4. File Connections
- **Depends on:** `src/app/abstract.ts`, `src/lib/models/post.model.ts`, `src/lib/interface/PostsInterface.ts`.
- **Used by:** `src/app/posts/post.service.ts`.

#### 5. Practical Example
`postService` calls `postRepository.create({ title: "My First Post", content: "Hello world!", userId })` to persist an article into MongoDB.

#### 6. Beginner Explanation
This file is the archive vault specifically designed for posts. It stores, searches, and deletes post documents in the MongoDB database.

---

### File 19: `src/app/posts/post.service.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/posts/post.service.ts`
- **File Name:** `post.service.ts`
- **Responsibility:** Business logic for posts: validates post content rules, manages like/reaction increments, and orchestrates post publishing workflows.
- **Why This File Exists:** Enforces business logic and validation for posts before interacting with the database.
- **Architectural Layer:** Business Logic Layer.

#### 2. Imports Explanation
- `import { PostRepository, postRepository } from "./post.repository"`: The data access repository.
- `import { IPost } from "../../lib/interface/PostsInterface"`: Post domain interface.
- `import { AppError } from "../../lib/error/AppError"`: Custom error class.

#### 3. Code Explanation
- **Class `PostService`:**
  - *Constructor:* `constructor(private repo: PostRepository = postRepository)`
  - *Methods:*
    - `createPost(data: Partial<IPost>)`: Validates title and content lengths, generates a unique ID, and saves via `repo.create()`.
    - `getFeed(page, limit)`: Returns paginated posts.
    - `getPostById(id: string)`: Retrieves a post; throws `AppError(404)` if not found.
    - `reactToPost(id: string, userId: string)`: Updates reactions count.

#### 4. File Connections
- **Depends on:** `src/app/posts/post.repository.ts`, `src/lib/interface/PostsInterface.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/posts/post.controller.ts`.

#### 5. Practical Example
When a user attempts to create a post with an empty title, `postService.createPost` catches the missing title and throws an `AppError("Title is required", 400)`.

#### 6. Beginner Explanation
The post service is the editor-in-chief. It reads the article, verifies it meets community standards, and sends it to the printing press (repository).

---

### File 20: `src/app/posts/Posts.route.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/posts/route.ts`
- **File Name:** `Posts.route.ts`
- **Responsibility:** Declares routes and HTTP mappings for post operations.
- **Why This File Exists:** Mounts endpoints (`/`, `/:id`, `/:id/react`) to `PostController`.
- **Architectural Layer:** Presentation / Routing Layer.

#### 2. Imports Explanation
- `import { Router } from "express"`: Express Router.
- `import { postController } from "./post.controller"`: Post controller instance.
- `import { authGuard } from "../../lib/auth/authGuard"`: JWT authentication guard.

#### 3. Code Explanation
- `const router = Router()`: Instantiates router.
- `router.get("/", postController.getAllPosts)`: Public feed endpoint.
- `router.get("/:id", postController.getPostById)`: Public post detail endpoint.
- `router.post("/", authGuard, postController.createPost)`: Protected post creation endpoint.
- `router.post("/:id/react", authGuard, postController.reactToPost)`: Protected reaction endpoint.
- `export default router`: Exported for mounting in `src/routes.ts`.

#### 4. File Connections
- **Depends on:** `src/app/posts/post.controller.ts`, `src/lib/Middleware`.
- **Used by:** `src/routes.ts`.

#### 5. Practical Example
A client sends `POST /api/v1/posts` with a Bearer token. `Posts.route.ts` runs `authGuard` to authenticate the user, then calls `postController.createPost`.

#### 6. Beginner Explanation
This file is the directory of all post URLs, telling Express which controller function should handle which URL.

---

## 2.5 User Module (`src/app/user/*`)

### File 21: `src/app/user/controller/user.controller.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/user/controller/user.controller.ts`
- **File Name:** `user.controller.ts`
- **Responsibility:** HTTP presentation controller for user profile management (profile lookup, profile updates, account deactivation).
- **Why This File Exists:** Handles HTTP input parsing, cookie/header reading, and status code formatting for user profile operations.
- **Architectural Layer:** Presentation / Controller Layer.

#### 2. Imports Explanation
- `import { Request, Response, NextFunction } from "express"`: Express handler types.
- `import { UserService, userService } from "../service/user.service"`: User domain business service.
- `import { AppError } from "../../../lib/error/AppError"`: Custom error class.

#### 3. Code Explanation
- **Class `UserController`:**
  - *Constructor:* `constructor(private service: UserService = userService)`
  - *Handlers:*
    - `getProfile`: Reads authenticated user's ID from `req.user.sub`, calls `service.getProfile()`, responds with HTTP `200 OK`.
    - `updateProfile`: Reads updated username or bio, calls `service.updateProfile()`, responds with HTTP `200 OK`.
    - `deactivateAccount`: Marks user account as `isDeleted: true`, clears session cookies, responds with HTTP `200 OK`.

#### 4. File Connections
- **Depends on:** `src/app/user/service/user.service.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/user/router/Users.route.ts`.

#### 5. Practical Example
A mobile app opens the settings page: `GET /api/v1/user/profile`. `UserController.getProfile` retrieves `req.user.sub`, requests the profile from `userService`, and returns the sanitized user JSON.

#### 6. Beginner Explanation
This file handles account settings. It acts like customer service at a bank: when you show your ID card, the agent looks up your account details or updates your phone number.

---

### File 22: `src/app/user/repository/user.repository.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/user/repository/user.repository.ts`
- **File Name:** `user.repository.ts`
- **Responsibility:** Data access repository for user profiles in MongoDB, extending `AbstractRepository<IUser>`.
- **Why This File Exists:** Encapsulates database queries on the `users` collection for user profile features.
- **Architectural Layer:** Data Access Layer.

#### 2. Imports Explanation
- `import { AbstractRepository } from "../../abstract"`: Generic CRUD base repository.
- `import { User, userDocument } from "../../../lib/models/user.model"`: Mongoose User model and document type.
- `import { IUser } from "../../../lib/interface/UserInterface"`: User domain interface.

#### 3. Code Explanation
- **Class `UserRepository extends AbstractRepository<IUser>`:**
  - *Constructor:* `super(User)` — Binds the Mongoose User model to the generic repository.
  - *Custom Methods:*
    - `findByEmail(email: string)`: Queries user by email.
    - `softDelete(id: string)`: Sets `{ isDeleted: true }` without dropping the document.

#### 4. File Connections
- **Depends on:** `src/app/abstract.ts`, `src/lib/models/user.model.ts`, `src/lib/interface/UserInterface.ts`.
- **Used by:** `src/app/user/service/user.service.ts`.

#### 5. Practical Example
When a user updates their bio, `userService` calls `userRepository.update({ _id: userId }, { bio: "Hello!" })`.

#### 6. Beginner Explanation
This is the database filing clerk for user profiles. It saves profile pictures, updates phone numbers, and manages account records.

---

### File 23: `src/app/user/router/Users.route.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/user/router/route.ts`
- **File Name:** `Posts.route.ts`
- **Responsibility:** Declares routes and security guards for user profile endpoints.
- **Why This File Exists:** Mounts profile endpoints (`/profile`, `/deactivate`) under `/api/v1/user`.
- **Architectural Layer:** Presentation / Routing Layer.

#### 2. Imports Explanation
- `import { Router } from "express"`: Express Router.
- `import { userController } from "../controller/user.controller"`: User controller instance.
- `import { authGuard } from "../../../lib/auth/authGuard"`: JWT authentication guard.

#### 3. Code Explanation
- `const router = Router()`: Instantiates router.
- `router.get("/profile", authGuard, userController.getProfile)`: Protected route to fetch current profile.
- `router.patch("/profile", authGuard, userController.updateProfile)`: Protected route to update profile.
- `router.delete("/account", authGuard, userController.deactivateAccount)`: Protected route to soft-delete account.
- `export default router`: Exported for mounting in `src/routes.ts`.

#### 4. File Connections
- **Depends on:** `src/app/user/controller/user.controller.ts`, `src/lib/Middleware`.
- **Used by:** `src/routes.ts`.

#### 5. Practical Example
When a user clicks "Delete Account" in the UI, `DELETE /api/v1/user/account` is routed through `authGuard` to `userController.deactivateAccount`.

#### 6. Beginner Explanation
This file is the roadmap for user account actions, ensuring all profile endpoints require a valid login badge (`authGuard`).

---

### File 24: `src/app/user/service/user.service.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/app/user/service/user.service.ts`
- **File Name:** `user.service.ts`
- **Responsibility:** Business logic for user management: profile data sanitization, password stripping before response, and soft deletion rules.
- **Why This File Exists:** Ensures user domain business logic is executed cleanly before database operations.
- **Architectural Layer:** Business Logic Layer.

#### 2. Imports Explanation
- `import { UserRepository, userRepository } from "../repository/user.repository"`: User data repository.
- `import { IUser } from "../../../lib/interface/UserInterface"`: User domain interface.
- `import { AppError } from "../../../lib/error/AppError"`: Custom error class.

#### 3. Code Explanation
- **Class `UserService`:**
  - *Constructor:* `constructor(private repo: UserRepository = userRepository)`
  - *Methods:*
    - `getProfile(userId: string)`: Fetches user by ID, strips sensitive fields (`password`), returns sanitized profile. Throws 404 if not found.
    - `updateProfile(userId: string, data: Partial<IUser>)`: Validates updates, executes update via repository.
    - `deactivateAccount(userId: string)`: Marks `isDeleted: true`.

#### 4. File Connections
- **Depends on:** `src/app/user/repository/user.repository.ts`, `src/lib/interface/UserInterface.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/user/controller/user.controller.ts`.

#### 5. Practical Example
When `userController` requests a user profile, `userService.getProfile` makes sure the hashed password string is deleted from the returned object so sensitive hashes are never transmitted across the network.

#### 6. Beginner Explanation
The user service is the privacy guard. It makes sure that when someone views a profile, secret information like passwords and private tokens are stripped out first.


---

## 2.6 Domain Interfaces & Declaration Merging (`src/lib/interface/*`, `src/lib/types/*`)

### File 25: `src/lib/interface/requestInterface.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/interface/requestInterface.ts`
- **File Name:** `requestInterface.ts`
- **Responsibility:** Augments Express's global `Request` interface with custom fields (`req.user`, `req.correlationId`) and defines the `AuthUserPayload` interface.
- **Why This File Exists:** In TypeScript, Express's `Request` object does not have `user` or `correlationId`. Without declaration merging, accessing `req.user` causes compile-time errors.
- **Architectural Layer:** Core Types / Declaration Augmentation Layer.

#### 2. Imports Explanation
- `import { IUser } from "./UserInterface"`: Domain user contract.
- `import { JwtPayload } from "jsonwebtoken"`: Base JWT claims structure (`iat`, `exp`, `sub`).

#### 3. Code Explanation
- **`interface AuthUserPayload extends Partial<IUser>, JwtPayload`:**
  - Combines domain user attributes (`sub`, `email`, `role`) with standard JWT payload claims.
- **`declare module "express-serve-static-core"`:**
  - Re-opens Express's core `Request` interface.
  - Adds `user?: AuthUserPayload` and `correlationId?: string`.
  - Enables full autocompletion and type safety for `req.user` across all controllers and middlewares.

#### 4. File Connections
- **Depends on:** `src/lib/interface/UserInterface.ts`.
- **Used by:** `src/lib/Middleware`, `src/pkg/correlation/correlationId.ts`, all controllers.

#### 5. Practical Example
Inside a controller:
```typescript
const userId = req.user?.sub; // TypeScript recognizes .user and .sub with zero type errors!
```

#### 6. Beginner Explanation
Express was built for JavaScript, which lets you attach anything to `req`. But TypeScript is strict and complains if it doesn't know about a property. This file tells TypeScript: "Hey, we are adding `user` and `correlationId` to every request, so please allow it!"

---

### File 26: `src/lib/interface/UserInterface.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/interface/UserInterface.ts`
- **File Name:** `UserInterface.ts`
- **Responsibility:** Defines the compile-time TypeScript type contract (`IUser`) for user accounts.
- **Why This File Exists:** Establishes a single source of truth for user attributes across models, repositories, services, DTOs, and JWT payloads.
- **Architectural Layer:** Domain / Interface Layer.

#### 2. Imports Explanation
- `import { Gender, Provider } from "../enum/enum"`: Enums for allowed genders and authentication providers.
- `import { Types } from "mongoose"`: For MongoDB `ObjectId` typing.

#### 3. Code Explanation
- **`interface IUser`:**
  - `_id?: Types.ObjectId`: MongoDB document ID.
  - `id?: string`: String representation of the ID.
  - `userName: string`: User's display name.
  - `email: string`: Account email address.
  - `password?: string`: Bcrypt hashed password (optional for Google OAuth users).
  - `provider?: Provider`: LOCAL (1) or GOOGLE (2).
  - `gender?: Gender`: MALE or FEMALE.
  - `phoneNumber?: string`: Mobile contact number.
  - `isVerified?: boolean`: Email confirmation status.
  - `isDeleted?: boolean`: Soft deletion flag.
  - `twoStepVerification?: boolean`: 2FA toggle.
  - `role?: string`: RBAC role ("user", "admin").

#### 4. File Connections
- **Depends on:** `src/lib/enum/enum.ts`.
- **Used by:** `src/lib/models/user.model.ts`, `src/app/auth/repository/auth.repository.ts`, `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
When `authRepository.createUser(userData)` is called, TypeScript checks that `userData` matches `Partial<IUser>`, preventing accidental typos like `username` instead of `userName`.

#### 6. Beginner Explanation
This file is the official identity card template for users. Every place in our application that talks about a "User" uses this blueprint.

---

### File 27: `src/lib/interface/PostsInterface.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/interface/PostsInterface.ts`
- **File Name:** `PostsInterface.ts`
- **Responsibility:** Defines the compile-time TypeScript contract (`IPost`) for posts.
- **Why This File Exists:** Enforces structural consistency across post schemas, repositories, and services.
- **Architectural Layer:** Domain / Interface Layer.

#### 2. Imports Explanation
- `import { Types } from "mongoose"`: Mongoose `ObjectId` typing for author references.

#### 3. Code Explanation
- **`interface IPost`:**
  - `content: string`: Main text body.
  - `title: string`: Article title.
  - `id?: string | number`: Optional unique post ID.
  - `userId: Types.ObjectId`: Relational foreign key referencing the author user.
  - `commentsCount?: number`: Counter tracking comments.
  - `reactionsCount?: number`: Counter tracking likes/reactions.
  - `allowComments?: boolean`: Flag enabling/disabling comments.

#### 4. File Connections
- **Depends on:** Mongoose types.
- **Used by:** `src/lib/models/post.model.ts`, `src/app/posts/post.repository.ts`, `src/app/posts/post.service.ts`.

#### 5. Practical Example
When creating a post, `postSchema` and `AbstractRepository<IPost>` ensure that `userId` is an ObjectId and `title` is a string.

#### 6. Beginner Explanation
This file is the blueprint for a social media post, defining what fields a post must have (title, content, author ID, comments count).

---

### File 28: `src/lib/types/index.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/types/index.ts`
- **File Name:** `index.ts`
- **Responsibility:** Central barrel re-export file for application-wide types and declaration extensions.
- **Why This File Exists:** Simplifies imports so other modules can import all custom types from a single path.
- **Architectural Layer:** Types / Re-Export Layer.

#### 2. Imports Explanation
- Re-exports `../interface/requestInterface`.
- Re-exports `./jwt`.

#### 3. Code Explanation
- `export * from "../interface/requestInterface"`
- `export * from "./jwt"`

#### 4. File Connections
- **Depends on:** `src/lib/interface/requestInterface.ts`, `src/lib/types/jwt.ts`.
- **Used by:** Any module needing global types.

#### 5. Practical Example
```typescript
import { AuthUserPayload } from "../../../lib/types";
```

#### 6. Beginner Explanation
This is the master directory index for all custom type definitions.

---

### File 29: `src/lib/types/jwt.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/types/jwt.ts`
- **File Name:** `jwt.ts`
- **Responsibility:** Augments the external `jsonwebtoken` library's type definitions with application claims.
- **Why This File Exists:** Informs TypeScript that tokens issued by this app contain `sub`, `email`, and `role`.
- **Architectural Layer:** Types / Ambient Declaration Layer.

#### 2. Imports Explanation
- None (declares module augmentation on `"jsonwebtoken"`).

#### 3. Code Explanation
- **`declare module "jsonwebtoken"`:**
  - Injects `interface payload { sub: string; email: string; role: string; }`.

#### 4. File Connections
- **Used by:** `src/app/auth/service/token.service.ts`, `src/lib/types/index.ts`.

#### 5. Practical Example
When signing or verifying tokens, TypeScript provides autocompletion for `decoded.email` and `decoded.role`.

#### 6. Beginner Explanation
This file teaches TypeScript about the custom information we print onto our security badges.

---

## 2.7 Mongoose Models & Schemas (`src/lib/models/*`)

### File 30: `src/lib/models/user.model.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/models/user.model.ts`
- **File Name:** `user.model.ts`
- **Responsibility:** Defines the MongoDB schema and Mongoose model for user accounts.
- **Why This File Exists:** Enforces database-level constraints (uniqueness, required fields, lowercase normalization, automatic timestamps) for the `users` collection.
- **Architectural Layer:** Data Access / Model Layer.

#### 2. Imports Explanation
- `import { HydratedDocument, model, Schema } from "mongoose"`: Mongoose schema and model constructors.
- `import { Gender, Provider } from "../enum/enum"`: Enums for validation.
- `import { IUser } from "../interface/UserInterface"`: TypeScript user contract.

#### 3. Code Explanation
- **`schema = new Schema<IUser>({ ... }, { timestamps: true })`:**
  - `userName`: Trimmed string, required.
  - `email`: Trimmed, lowercase, unique index (`unique: true`), min 5, max 100 chars.
  - `password`: Conditional required function:
    ```typescript
    required: function (this: IUser): boolean {
        return this.provider === Provider.LOCAL || !this.provider;
    }
    ```
    *Why?* Local users MUST have a password; Google OAuth users authenticate via Google and do NOT have a password.
  - `provider`: Numeric enum, defaults to `Provider.LOCAL` (1).
  - `gender`: Enum (`MALE`, `FEMALE`).
  - `isVerified`: Boolean, default `false`.
  - `isDeleted`: Boolean, default `false` (soft delete).
  - `twoStepVerification`: Boolean, default `false`.
  - `role`: String, default `"user"`.
  - `timestamps: true`: Automatically manages `createdAt` and `updatedAt`.
- **`export const User = model<IUser>("User", schema)`**

#### 4. File Connections
- **Depends on:** `src/lib/enum/enum.ts`, `src/lib/interface/UserInterface.ts`.
- **Used by:** `src/app/auth/repository/auth.repository.ts`, `src/app/user/repository/user.repository.ts`.

#### 5. Practical Example
If a user registers with `"Alex@EXAMPLE.COM"`, Mongoose normalizes it to `"alex@example.com"`, preventing duplicate accounts caused by casing.

#### 6. Beginner Explanation
This is the database mold for a user. It guarantees that every user record saved in MongoDB has an email, that no two users share the same email, and that passwords are required only for users who don't sign in with Google.

---

### File 31: `src/lib/models/otp.model.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/models/otp.model.ts`
- **File Name:** `otp.model.ts`
- **Responsibility:** Defines the MongoDB schema and Mongoose model for one-time verification codes, featuring automated TTL expiration.
- **Why This File Exists:** Persists temporary OTP codes and uses MongoDB's built-in Time-To-Live (TTL) index to delete expired codes automatically without cron jobs.
- **Architectural Layer:** Data Access / Model Layer.

#### 2. Imports Explanation
- `import { Schema, model, Document } from "mongoose"`: Mongoose schema and model primitives.

#### 3. Code Explanation
- **`otpSchema` Definition:**
  - `code`: 6-digit string, required.
  - `email`: Recipient email, trimmed, required.
  - `isDone`: Boolean, default `false` (marks code as consumed).
  - `expiredAt`: Date with a **TTL Index**:
    ```typescript
    expiredAt: {
        type: Date,
        required: true,
        index: { expires: 0 },
    }
    ```
    *How it works:* MongoDB has an internal background thread that runs every 60 seconds. When `new Date() >= expiredAt`, MongoDB automatically deletes the document!
- **`export const Otp = model<IOtp>("Otp", otpSchema)`**

#### 4. File Connections
- **Used by:** `src/app/auth/repository/otp.repository.ts`.

#### 5. Practical Example
An OTP is created with `expiredAt = now + 10 minutes`. Exactly 10 minutes later, MongoDB's background thread purges the record from the database.

#### 6. Beginner Explanation
This file creates self-destructing verification codes. Just like a mission briefing in an action movie, when the timer expires, MongoDB automatically erases the code.

---

### File 32: `src/lib/models/refreshToken.model.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/models/refreshToken.model.ts`
- **File Name:** `refreshToken.model.ts`
- **Responsibility:** Schema and model for tracking hashed refresh tokens, token families, and revocation timestamps.
- **Why This File Exists:** Implements the database backing for Refresh Token Rotation (RTR). Storing token hashes (rather than plaintext tokens) protects user sessions even if the database is leaked.
- **Architectural Layer:** Data Access / Model Layer.

#### 2. Imports Explanation
- `import { Schema, model, Document, Types } from "mongoose"`: Mongoose primitives.

#### 3. Code Explanation
- **`refreshTokenSchema`:**
  - `user`: `Schema.Types.ObjectId`, references `"User"`, indexed.
  - `tokenHash`: SHA-256 string, `unique: true`.
  - `family`: UUID string, indexed for rapid family invalidation.
  - `expiresAt`: Date, indexed with `{ expireAfterSeconds: 0 }` for automatic TTL cleanup.
  - `revokedAt`: Date or null (null = active token).
- **`export const RefreshToken = model<IRefreshToken>("RefreshToken", refreshTokenSchema)`**

#### 4. File Connections
- **Used by:** `src/app/auth/repository/refreshToken.repository.ts`.

#### 5. Practical Example
When a user logs in, a refresh token record is created with a new family UUID. When rotated, `revokedAt` is populated. If that rotated token is presented again, all records with that `family` UUID are revoked.

#### 6. Beginner Explanation
This is the database registry of valid login sessions. It keeps track of which keys are currently active, which keys have been replaced, and which family group they belong to.

---

### File 33: `src/lib/models/post.model.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/models/post.model.ts`
- **File Name:** `post.model.ts`
- **Responsibility:** Defines the MongoDB schema and model for community posts.
- **Why This File Exists:** Enforces content length limits, author relationships (`userId`), and engagement counters for posts.
- **Architectural Layer:** Data Access / Model Layer.

#### 2. Imports Explanation
- `import { Schema, model } from 'mongoose'`: Mongoose schema and model constructors.
- `import { IPost } from '../interface/PostsInterface'`: TypeScript post contract.

#### 3. Code Explanation
- **`postSchema`:**
  - `id`: Unique string identifier, required.
  - `userId`: `Schema.Types.ObjectId`, references `"User"`, required.
  - `title`: String, minlength 3, maxlength 100, required.
  - `content`: String, minlength 3, maxlength 1000, required.
  - `commentsCount`: Number, default 0.
  - `reactionsCount`: Number, default 0.
  - `allowComments`: Boolean, default true.
- **`export const Post = model<IPost>('Post', postSchema)`**

#### 4. File Connections
- **Depends on:** `src/lib/interface/PostsInterface.ts`.
- **Used by:** `src/app/posts/post.repository.ts`.

#### 5. Practical Example
When a user publishes a post, Mongoose validates that the title is at least 3 characters and the content is under 1,000 characters before writing to the database.

#### 6. Beginner Explanation
This is the blueprint for a post in the database. It guarantees that every post has an author, a title, content, and counters for likes and comments.

---

## 2.8 Shared Libraries & Infrastructure Adapters (`src/lib/*`)

### File 34: `src/lib/Middleware`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/auth/authGuard.ts`
- **File Name:** `authGuard.ts`
- **Responsibility:** Authentication middleware that inspects the HTTP `Authorization` header, verifies the Bearer JWT token, and attaches the decoded payload to `req.user`.
- **Why This File Exists:** Protects private endpoints from unauthenticated access.
- **Architectural Layer:** Middleware / Security Layer.

#### 2. Imports Explanation
- `import { Request, Response, NextFunction } from "express"`: Middleware signature types.
- `import jwt from "jsonwebtoken"`: JWT verification function.
- `import { config } from "../config/env"`: Accesses `config.jwt.secret`.
- `import { AppError } from "../error/AppError"`: Custom error class.
- `import { AuthUserPayload } from "../interface/requestInterface"`: Decoded payload type.

#### 3. Code Explanation
- **`authGuard(req, res, next)` function:**
  1. Reads `req.headers.authorization`.
  2. Checks format: must start with `"Bearer "`. If missing, calls `next(new AppError("Unauthorized - No Token Provided", 401))`.
  3. Extracts raw token: `token = authHeader.split(" ")[1]`.
  4. Verifies cryptographic signature: `jwt.verify(token, config.jwt.secret)`.
  5. Attaches payload to `req.user = decoded as AuthUserPayload`.
  6. Calls `next()` to proceed to the controller.
  7. If verification fails (expired or tampered token), catches error and calls `next(new AppError("Unauthorized - Invalid or Expired Token", 401))`.

#### 4. File Connections
- **Depends on:** `src/lib/config/env.ts`, `src/lib/error/AppError.ts`, `src/lib/interface/requestInterface.ts`.
- **Used by:** `src/app/auth/router/auth.router.ts`, `src/app/posts/Posts.route.ts`, `src/app/comments/router/route.ts`, `src/app/user/router/Users.route.ts`.

#### 5. Practical Example
A client sends `GET /api/v1/user/profile` with `Authorization: Bearer eyJhbGci...`. `authGuard` verifies the signature, attaches `{ sub: "user_123", email: "user@test.com" }` to `req.user`, and lets the controller read `req.user.sub`.

#### 6. Beginner Explanation
`authGuard` is the security guard at the VIP entrance. Before letting anyone into private club rooms (protected routes), it inspects your wristband (JWT token). If your wristband is missing, fake, or expired, you are turned away with a 401 Unauthorized status.

---

### File 35: `src/lib/cache/init.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/cache/init.ts`
- **File Name:** `init.ts`
- **Responsibility:** Initializes and exports the application's active `ICacheProvider` singleton (Redis).
- **Why This File Exists:** Centralizes cache instantiation so the entire application shares a single, efficient Redis connection pool.
- **Architectural Layer:** Infrastructure / Cache Initialization Layer.

#### 2. Imports Explanation
- `import { ICacheProvider } from "../../pkg/cache/cacheInterface"`: Abstract cache interface.
- `import { RedisCacheProvider } from "../../pkg/cache/redis"`: Concrete Redis adapter.
- `import { config } from "../config/env"`: Reads Redis connection settings.

#### 3. Code Explanation
- `export const cacheProvider: ICacheProvider = new RedisCacheProvider({ host: config.redis.host, port: config.redis.port, ... })`
- Instantiates a single `RedisCacheProvider` instance and exports it typed as the abstract `ICacheProvider`.

#### 4. File Connections
- **Depends on:** `src/pkg/cache/cacheInterface.ts`, `src/pkg/cache/redis.ts`, `src/lib/config/env.ts`.
- **Used by:** `src/lib/cache/withCache.ts`.

#### 5. Practical Example
Whenever a query needs caching, `withCache.ts` uses the `cacheProvider` exported from this file to talk to Redis.

#### 6. Beginner Explanation
This file sets up our connection to Redis when the app starts, so any other part of the app can use the cache without reconnecting.

---

### File 36: `src/lib/cache/withCache.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/cache/withCache.ts`
- **File Name:** `withCache.ts`
- **Responsibility:** Higher-order function implementing the **Cache-Aside Pattern**.
- **Why This File Exists:** Eliminates repetitive "check cache, query DB, set cache" code across services and repositories.
- **Architectural Layer:** Infrastructure / Caching Utility Layer.

#### 2. Imports Explanation
- `import { cacheProvider } from "./init"`: The shared cache instance.

#### 3. Code Explanation
- **`withCache<T>(key: string, ttlSeconds: number, fetcher: () => Promise<T>): Promise<T>`:**
  1. Checks Redis: `const cached = await cacheProvider.get(key)`.
  2. If found, deserializes `JSON.parse(cached)` and returns immediately (**Cache Hit**).
  3. If missing (**Cache Miss**), executes `fetcher()` (the database query).
  4. Stores result in Redis: `await cacheProvider.set(key, JSON.stringify(result), ttlSeconds)`.
  5. Returns the fresh result.
  6. If Redis throws an error, logs the error and gracefully falls back to `fetcher()` so users never experience outages due to cache failures.

#### 4. File Connections
- **Depends on:** `src/lib/cache/init.ts`.
- **Used by:** Any service or repository query requiring high-speed caching.

#### 5. Practical Example
```typescript
const feed = await withCache("user:feed:123", 300, () => postRepo.getFeed());
// First call: runs database query (250ms).
// Next calls within 5 minutes: returned from Redis memory in 2ms!
```

#### 6. Beginner Explanation
Imagine you're studying for an exam. Instead of looking up an answer in a heavy textbook every single time (database), you write it down on a sticky note on your desk (cache). If it's on the note, you answer instantly. If not, you check the textbook, write a new sticky note, and answer.

---

### File 37: `src/lib/config/env.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/config/env.ts`
- **File Name:** `env.ts`
- **Responsibility:** Loads `.env` file variables using `dotenv` and exports a strongly typed, frozen configuration object with safe defaults.
- **Why This File Exists:** Prevents raw `process.env.VARIABLE_NAME` lookups scattered throughout the codebase. Provides type safety, default values, and a single source of truth for configuration.
- **Architectural Layer:** Configuration Layer.

#### 2. Imports Explanation
- `import dotenv from "dotenv"`: Loads key-value pairs from `.env` into `process.env`.
- `import path from "node:path"`: Resolves absolute file paths.

#### 3. Code Explanation
- `dotenv.config()`: Reads `.env`.
- **`config` Object:**
  - `port`: `process.env.PORT || 3000`
  - `db`: `{ url: process.env.DB_URL || "mongodb://127.0.0.1:27017/facebook" }`
  - `jwt`: `{ secret, refreshSecret }`
  - `google`: `{ clientId }`
  - `redis`: `{ host, port, user, password }`
  - `mail`: `{ provider, fromName, fromEmail }`
  - `nodeMailer`: SMTP settings
  - `mailJet`: API keys
- `export default config`: Freezes and exports configuration.

#### 4. File Connections
- **Used by:** Almost every subsystem (`server.ts`, `connections.ts`, `token.service.ts`, `redis.ts`, `nodeMailer.ts`, `googleauth.ts`).

#### 5. Practical Example
`server.ts` reads `config.port` to know which port to listen on, without worrying whether `process.env.PORT` was defined.

#### 6. Beginner Explanation
`env.ts` is the control panel. Instead of hard-coding passwords and ports inside your code, you put them in a `.env` file, and `env.ts` reads them and hands them out safely to the rest of the app.

---

### File 38: `src/lib/db/connections.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/db/connections.ts`
- **File Name:** `connections.ts`
- **Responsibility:** Manages MongoDB database connections using Mongoose, including connection events, retry handling, and graceful disconnection.
- **Why This File Exists:** Isolates database connection lifecycle and socket management from server startup and business logic.
- **Architectural Layer:** Infrastructure / Database Connection Layer.

#### 2. Imports Explanation
- `import mongoose from "mongoose"`: Official Mongoose library.
- `import { config } from "../config/env"`: Accesses `config.db.url`.

#### 3. Code Explanation
- **`connectDB()` function:**
  - Connects to MongoDB via `mongoose.connect(config.db.url)`.
  - Registers listeners: `mongoose.connection.on("error", ...)` and `mongoose.connection.on("disconnected", ...)`.
  - Logs connection success.
- **`disconnectDB()` function:**
  - Closes the connection cleanly via `mongoose.disconnect()` during application shutdown.

#### 4. File Connections
- **Depends on:** `src/lib/config/env.ts`.
- **Used by:** `src/server.ts`.

#### 5. Practical Example
During startup, `server.ts` awaits `connectDB()`. If MongoDB is down, the function logs an error and causes the bootstrap sequence to halt before opening the HTTP port.

#### 6. Beginner Explanation
This file is the pipeline to the database warehouse. It opens the pipe on startup, watches for leaks (connection errors), and closes the valve cleanly when the server turns off.

---

### File 39: `src/lib/email/initEmail.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/email/initEmail.ts`
- **File Name:** `initEmail.ts`
- **Responsibility:** Email provider factory following the **Factory Pattern**. Initializes either Nodemailer (SMTP) or Mailjet (HTTP API) based on configuration.
- **Why This File Exists:** Enables switching email providers via environment variables (`MAIL_PROVIDER=mailjet` vs `MAIL_PROVIDER=nodemailer`) without modifying any application code.
- **Architectural Layer:** Infrastructure / Email Factory Layer.

#### 2. Imports Explanation
- `import { MailProvider } from "../../pkg/email/mailInterface"`: Abstract email provider contract.
- `import { NodeMailerProvider } from "../../pkg/email/nodeMailer"`: Concrete SMTP provider.
- `import { MailJetProvider } from "../../pkg/email/mailjet"`: Concrete Mailjet provider.
- `import { config } from "../config/env"`: Reads `config.mail.provider`.

#### 3. Code Explanation
- **`initEmail(): MailProvider` function:**
  - Evaluates `config.mail.provider`.
  - If `"mailjet"`, instantiates and returns `new MailJetProvider(...)`.
  - Otherwise, defaults to `new NodeMailerProvider()`.
- Exports a shared `mailProvider` singleton instance.

#### 4. File Connections
- **Depends on:** `src/pkg/email/mailInterface.ts`, `src/pkg/email/nodeMailer.ts`, `src/pkg/email/mailjet.ts`, `src/lib/config/env.ts`.
- **Used by:** `src/server.ts`, `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
In local development, you use Nodemailer with a test SMTP server. When deploying to production on AWS, you change `.env` to `MAIL_PROVIDER=mailjet` and supply API keys. The app seamlessly switches delivery providers without changing a single line of business logic!

#### 6. Beginner Explanation
This is the post office dispatcher. Depending on the setting in your configuration file, the dispatcher decides whether to deliver letters by postal truck (Nodemailer SMTP) or air courier (Mailjet API).

---

### File 40: `src/lib/email/nodeMailer.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/email/nodeMailer.ts`
- **File Name:** `nodeMailer.ts`
- **Responsibility:** Provides a pre-configured, shared instance of `NodeMailerProvider`.
- **Why This File Exists:** Offers a direct, ready-to-use Nodemailer instance for modules requiring SMTP delivery specifically.
- **Architectural Layer:** Infrastructure / Email Adapter Layer.

#### 2. Imports Explanation
- `import { NodeMailerProvider } from "../../pkg/email/nodeMailer"`: Concrete Nodemailer provider class.

#### 3. Code Explanation
- `export const nodeMailer = new NodeMailerProvider()`
- `export default nodeMailer`

#### 4. File Connections
- **Depends on:** `src/pkg/email/nodeMailer.ts`.
- **Used by:** Subsystems needing direct Nodemailer transport.

#### 5. Practical Example
Can be used directly in background notification workers or maintenance alerts.

#### 6. Beginner Explanation
A pre-stamped, pre-addressed envelope ready to send emails through Nodemailer.

---

### File 41: `src/lib/enum/enum.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/enum/enum.ts`
- **File Name:** `enum.ts`
- **Responsibility:** Central registry of domain enumerations (`Gender`, `Provider`, `Role`).
- **Why This File Exists:** Eliminates "magic numbers" and string typos across models, DTOs, and services.
- **Architectural Layer:** Domain / Enum Layer.

#### 2. Imports Explanation
- None (pure TypeScript enumerations).

#### 3. Code Explanation
- `export enum Gender { MALE = "male", FEMALE = "female" }`
- `export enum Provider { LOCAL = 1, GOOGLE = 2 }`
- `export enum Role { USER = "user", ADMIN = "admin" }`

#### 4. File Connections
- **Used by:** `src/lib/interface/UserInterface.ts`, `src/lib/models/user.model.ts`, `src/app/auth/dto/dto.ts`.

#### 5. Practical Example
Instead of writing `if (user.provider === 1)` (a magic number), you write `if (user.provider === Provider.LOCAL)`, making the code self-explanatory and safe against typos.

#### 6. Beginner Explanation
Enums are fixed drop-down menus in code. Instead of letting anyone type whatever string they want, an enum limits choices to a strict, pre-approved list.

---

### File 42: `src/lib/error/AppError.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/error/AppError.ts`
- **File Name:** `AppError.ts`
- **Responsibility:** Custom operational error class extending JavaScript's built-in `Error`. Associates human-readable error messages with HTTP status codes.
- **Why This File Exists:** Distinguishes between predictable operational errors (e.g., 400 Bad Request, 401 Unauthorized, 404 Not Found, 409 Conflict) and unexpected programmatic bugs (e.g., `TypeError`, database connection drop).
- **Architectural Layer:** Core Error / Exception Layer.

#### 2. Imports Explanation
- None (extends standard JavaScript `Error`).

#### 3. Code Explanation
- **Class `AppError extends Error`:**
  - Properties:
    - `statusCode: number`: HTTP status code (e.g., 400, 401, 404).
    - `status: string`: Derived as `"fail"` for 4xx codes or `"error"` for 5xx codes.
    - `isOperational: boolean`: Always `true` for `AppError`, signaling to the global error handler that this error is known and safe to expose to the client.
  - Constructor:
    ```typescript
    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
    ```
    *`Error.captureStackTrace`:* Preserves the true stack trace where the error originated, excluding the `AppError` constructor itself.

#### 4. File Connections
- **Used by:** Every controller, service, middleware, and the global error handler.

#### 5. Practical Example
When a user submits an existing email during registration:
```typescript
throw new AppError("Email already in use", 409);
```
The global error handler catches it, reads `err.statusCode = 409`, and sends a clean HTTP 409 Conflict response.

#### 6. Beginner Explanation
Standard errors in JavaScript don't know anything about HTTP status codes. `AppError` is a special error that carries a status code (like 404 or 401) with it, so our API knows exactly what HTTP status to send back to the user.

---

### File 43: `src/lib/error/errorhandler.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/error/errorhandler.ts`
- **File Name:** `errorhandler.ts`
- **Responsibility:** Express global error-handling middleware. Catches all errors from the pipeline and sends formatted, client-safe JSON responses.
- **Why This File Exists:** Acts as the terminal safety net. Prevents internal database details, secret keys, or raw stack traces from leaking to clients in production.
- **Architectural Layer:** Presentation / Error Boundary Layer.

#### 2. Imports Explanation
- `import { Request, Response, NextFunction } from "express"`: Types for Express 4-parameter error middleware.
- `import { AppError } from "./AppError"`: Custom operational error class.
- `import { logger } from "../../pkg/logger/logger"`: Structured logger.

#### 3. Code Explanation
- **`errorHandler(err, req, res, next)` function:**
  - Notice the **4 parameters** `(err, req, res, next)`. In Express, having 4 parameters is how Express identifies an error-handling middleware!
  - Determines status: `const statusCode = err.statusCode || 500`.
  - Determines message:
    - If `err.isOperational` is true, uses `err.message` (safe for clients).
    - If it's an unexpected bug (not operational), logs the full error stack via `logger.error()` and sends a generic `"Internal Server Error"` in production.
  - Responds with JSON:
    ```json
    {
      "status": "fail",
      "message": "Email already in use",
      "correlationId": "9b1deb4d-..."
    }
    ```

#### 4. File Connections
- **Depends on:** `src/lib/error/AppError.ts`, `src/pkg/logger/logger.ts`.
- **Used by:** Registered at the very end of `src/app.ts`.

#### 5. Practical Example
If a database query throws an unhandled exception inside a controller, the exception skips normal middlewares and jumps straight into `errorHandler`, which formats a clean 500 response and logs the stack trace.

#### 6. Beginner Explanation
This is the hospital emergency room of our app. Whenever any part of the app crashes or throws an error, it gets sent here. The error handler cleans it up, bandages the response so no secrets leak out, and tells the user what happened in polite, friendly language.

---

### File 44: `src/lib/utils/bcrypt.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/utils/bcrypt.ts`
- **File Name:** `bcrypt.ts`
- **Responsibility:** Re-export bridge module exposing `hashPassword` and `comparePassword` from `./hashPas`.
- **Why This File Exists:** Provides an intuitive naming alias (`bcrypt.ts`) for password hashing functions while avoiding duplicate code.
- **Architectural Layer:** Utilities Layer.

#### 2. Imports Explanation
- Re-exports `hashPassword`, `comparePassword`, and default export from `./hashPas`.

#### 3. Code Explanation
- `export { hashPassword, comparePassword } from "./hashPas"`
- `export { default } from "./hashPas"`

#### 4. File Connections
- **Depends on:** `src/lib/utils/hashPas.ts`.
- **Used by:** Available for authentication and password utilities.

#### 5. Practical Example
A developer can import hashing utilities from either `lib/utils/hashPas` or `lib/utils/bcrypt`.

#### 6. Beginner Explanation
A shortcut link (alias) that points to the actual password hashing file.

---

### File 45: `src/lib/utils/genrateToken.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/utils/genrateToken.ts`
- **File Name:** `genrateToken.ts`
- **Responsibility:** Lightweight helper function that signs a 1-hour JWT token.
- **Why This File Exists:** Offers a quick, one-line JWT signing utility for tests, seeders, or lightweight operations.
- **Architectural Layer:** Utilities Layer.

#### 2. Imports Explanation
- `import jwt, { JwtPayload } from "jsonwebtoken"`: JWT signing library.
- `import { config } from "../config/env"`: Reads `config.jwt.secret`.
- `import { IUser } from "../interface/UserInterface"`: User claims type.

#### 3. Code Explanation
- **`generateToken(payload)`:**
  ```typescript
  export const generateToken = (payload: JwtPayload & Partial<IUser>) => {
      return jwt.sign(payload, config.jwt.secret, { expiresIn: "1h" });
  };
  ```

#### 4. File Connections
- **Depends on:** `src/lib/config/env.ts`, `src/lib/interface/UserInterface.ts`.

#### 5. Practical Example
Used to quickly generate a session token for testing endpoints without going through the full refresh token rotation service.

#### 6. Beginner Explanation
A stamp machine that creates a 1-hour temporary access pass.

---

### File 46: `src/lib/utils/googleauth.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/utils/googleauth.ts`
- **File Name:** `googleauth.ts`
- **Responsibility:** Cryptographic verification of Google OAuth2 ID tokens using Google's public key certificates.
- **Why This File Exists:** When users sign in with Google on a mobile app or frontend, the frontend sends a Google `idToken` to our backend. We must verify that the token was authentically signed by Google and that the `audience` matches our app before trusting the user's email.
- **Architectural Layer:** Utilities / External Authentication Layer.

#### 2. Imports Explanation
- `import { OAuth2Client, TokenPayload } from "google-auth-library"`: Google's official OAuth verification SDK.
- `import { AppError } from "../error/AppError"`: Custom error class.
- `import { config } from "../config/env"`: Accesses `config.google.clientId`.

#### 3. Code Explanation
- `const client = new OAuth2Client()`
- **`verifyGoogleToken(token: string): Promise<TokenPayload>`:**
  1. Calls `client.verifyIdToken({ idToken: token, audience: config.google.clientId })`.
  2. Extracts the verified payload: `ticket.getPayload()`.
  3. If missing or invalid, throws `new AppError("Invalid Verification Token", 401)`.
  4. Returns the verified Google profile object (containing `email`, `name`, `sub`, etc.).

#### 4. File Connections
- **Depends on:** `src/lib/config/env.ts`, `src/lib/error/AppError.ts`.
- **Used by:** `src/app/auth/service/auth.service.ts` (`loginWithGoogle`).

#### 5. Practical Example
A user clicks "Sign In With Google" on the frontend. The frontend sends the Google token to `POST /api/v1/auth/google`. `verifyGoogleToken` verifies Google's signature and confirms the user is truly `john@gmail.com`.

#### 6. Beginner Explanation
This file calls Google's servers to verify a user's Google ID badge. It makes sure no one created a fake Google badge in Photoshop.

---

### File 47: `src/lib/utils/hashPas.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/utils/hashPas.ts`
- **File Name:** `hashPas.ts`
- **Responsibility:** Password hashing using bcrypt with 10 salt rounds and constant-time password comparison.
- **Why This File Exists:** Plaintext passwords must NEVER be saved in a database. This module isolates all password cryptography.
- **Architectural Layer:** Utilities / Security Layer.

#### 2. Imports Explanation
- `import bcrypt from "bcrypt"`: Industry-standard adaptive password hashing library.

#### 3. Code Explanation
- **`hashPassword(password: string): Promise<string>`:**
  - Runs `bcrypt.hash(password, 10)`.
  - Generates a unique 128-bit cryptographic salt and computes \(2^{10} = 1024\) hashing rounds.
  - Returns a 60-character hash string (e.g. `$2b$10$...`).
- **`comparePassword(password: string, hash: string): Promise<boolean>`:**
  - Runs `bcrypt.compare(password, hash)`.
  - Performs constant-time comparison to prevent timing attacks.
  - Returns `true` if valid, `false` otherwise.

#### 4. File Connections
- **Used by:** `src/app/auth/service/auth.service.ts`, `src/lib/utils/bcrypt.ts`.

#### 5. Practical Example
When a user registers with `"MyPassword123"`, `hashPassword` turns it into `$2b$10$e8T...`. When they log in, `comparePassword` checks if the entered password matches that hash.

#### 6. Beginner Explanation
A meat grinder for passwords. You put a password in, and it comes out as ground beef (a hash). It's mathematically impossible to turn ground beef back into a steak, but if someone brings another steak, the grinder can tell you if it's the exact same meat.

---

### File 48: `src/lib/utils/otp.generator.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/utils/otp.generator.ts`
- **File Name:** `otp.generator.ts`
- **Responsibility:** Generates random 6-digit numeric verification strings between `"100000"` and `"999999"`.
- **Why This File Exists:** Supplies temporary verification codes for email confirmation and password resets.
- **Architectural Layer:** Utilities Layer.

#### 2. Imports Explanation
- None (uses JavaScript `Math`).

#### 3. Code Explanation
- **`generateOtpEmail(): string`:**
  - `Math.random()` produces a float in \([0, 1)\).
  - Multiplied by 900,000 &rarr; range \([0, 899999.999...)\).
  - Plus 100,000 &rarr; range \([100000, 999999.999...)\).
  - `Math.floor()` rounds down to integer.
  - `.toString()` returns a 6-digit string like `"749201"`.

#### 4. File Connections
- **Used by:** `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
When a user registers, `authService` calls `generateOtpEmail()` to generate `"482910"` and emails it to the user.

#### 6. Beginner Explanation
A digital roll of dice with 900,000 sides, guaranteeing you get a random 6-digit number between 100,000 and 999,999.

---

### File 49: `src/lib/validation/validation.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/lib/validation/validation.ts`
- **File Name:** `validation.ts`
- **Responsibility:** Generic request body validation utility using Zod schemas.
- **Why This File Exists:** Bridges Zod schemas with Express controllers, transforming validation failures into formatted `AppError(400 Bad Request)` exceptions.
- **Architectural Layer:** Validation / Utility Layer.

#### 2. Imports Explanation
- `import { ZodType } from "zod"`: Base type for Zod schemas.
- `import { AppError } from "../error/AppError"`: Custom error class.

#### 3. Code Explanation
- **`validateBody<T>(dto: ZodType<T>, body: unknown): T`:**
  - Executes `dto.safeParse(body)`.
  - If validation fails (`!result.success`):
    - Maps over issues to create formatted strings: `"email : Invalid email format"`.
    - Throws `new AppError(errMessage.join(", "), 400)`.
  - If valid: returns `result.data as T`.

#### 4. File Connections
- **Depends on:** `src/lib/error/AppError.ts`.
- **Used by:** `src/app/auth/controller/auth.controller.ts`.

#### 5. Practical Example
Inside a controller:
```typescript
const validated = validateBody(loginDto, req.body);
// If body has invalid email, throws 400 immediately.
// If valid, `validated` has type { email: string; password: string; }.
```

#### 6. Beginner Explanation
A cookie cutter. If dough (incoming JSON) fits into the cutter (Zod schema), it comes through clean and ready. If not, it gets rejected right away with a list of reasons why it didn't fit.


---

## 2.9 Internal Utility Packages (`src/pkg/*`)

### File 50: `src/pkg/cache/cacheInterface.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/cache/cacheInterface.ts`
- **File Name:** `cacheInterface.ts`
- **Responsibility:** Abstract interface contract (`ICacheProvider`) defining cache operations (`get`, `set`, `del`).
- **Why This File Exists:** Implements the **Dependency Inversion Principle (DIP)**. High-level services depend on this interface, not directly on the concrete `ioredis` library.
- **Architectural Layer:** Infrastructure Contract Layer.

#### 2. Imports Explanation
- None (pure TypeScript interface).

#### 3. Code Explanation
- **`interface ICacheProvider`:**
  - `set(key: string, value: string, ttl: number): Promise<string | null>`: Stores a key with a TTL in seconds.
  - `get(key: string): Promise<string | null>`: Retrieves a cached string or null.
  - `del(key: string): Promise<number>`: Removes a key from the cache.

#### 4. File Connections
- **Implemented by:** `src/pkg/cache/redis.ts`.
- **Used by:** `src/lib/cache/init.ts`, `src/lib/cache/withCache.ts`.

#### 5. Practical Example
If the engineering team decides to replace Redis with Memcached or an in-memory cache during unit testing, they create a class implementing `ICacheProvider` without modifying any controllers or services!

#### 6. Beginner Explanation
This is the contract for any caching system. It says: "Any cache we use in this company must know how to save an item, read an item, and delete an item."

---

### File 51: `src/pkg/cache/redis.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/cache/redis.ts`
- **File Name:** `redis.ts`
- **Responsibility:** Concrete Redis adapter implementing `ICacheProvider` using `ioredis`.
- **Why This File Exists:** Encapsulates Redis connection management, lazy connecting, retry caps, and TTL commands.
- **Architectural Layer:** Infrastructure / Adapter Layer.

#### 2. Imports Explanation
- `import Redis from "ioredis"`: Official high-performance Redis client.
- `import { ICacheProvider } from "./cacheInterface"`: The interface this class satisfies.

#### 3. Code Explanation
- **Class `RedisCacheProvider implements ICacheProvider`:**
  - Constructor:
    ```typescript
    this.client = new Redis({
        host: config.host,
        port: typeof config.port === "string" ? parseInt(config.port, 10) : config.port,
        password: config.password || undefined,
        lazyConnect: true,
        maxRetriesPerRequest: 3,
    });
    ```
    - `lazyConnect: true`: Prevents crashing the app on startup if Redis is temporarily offline.
    - `maxRetriesPerRequest: 3`: Prevents hanging requests indefinitely on connection drops.
  - `set(key, value, ttl)`: Calls `this.client.set(key, value, "EX", ttl)`.
  - `get(key)`: Calls `this.client.get(key)`.
  - `del(key)`: Calls `this.client.del(key)`.

#### 4. File Connections
- **Depends on:** `src/pkg/cache/cacheInterface.ts`.
- **Used by:** `src/lib/cache/init.ts`.

#### 5. Practical Example
When `withCache` wants to save a query result for 60 seconds, it calls `redisCacheProvider.set("feed:recent", jsonString, 60)`. Redis stores it and automatically deletes it after 60 seconds.

#### 6. Beginner Explanation
This is the technician who knows how to talk to Redis. It translates our generic cache requests into the exact commands Redis understands.

---

### File 52: `src/pkg/correlation/correlationId.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/correlation/correlationId.ts`
- **File Name:** `correlationId.ts`
- **Responsibility:** Distributed tracing middleware. Generates a unique UUID v4 for each incoming request, attaches it to `req.correlationId`, and echoes it in the `X-Correlation-ID` response header.
- **Why This File Exists:** Allows tracking a request across log files, microservices, and client bug reports.
- **Architectural Layer:** Middleware / Observability Layer.

#### 2. Imports Explanation
- `import crypto from "node:crypto"`: Built-in Node.js crypto module for `randomUUID()`.
- `import { Request, Response, NextFunction } from "express"`: Express middleware types.

#### 3. Code Explanation
- **`correlationId(req, res, next)` function:**
  1. `const id = crypto.randomUUID()`: Generates a fresh UUID v4.
  2. `req.correlationId = id`: Stores on the request object.
  3. `res.setHeader("X-Correlation-ID", id)`: Sets the HTTP response header.
  4. `next()`: Proceeds to next middleware.

#### 4. File Connections
- **Used by:** Registered as an early global middleware in `src/app.ts`.

#### 5. Practical Example
A user reports that their payment failed. You ask them for the `X-Correlation-ID` header from their network tab (e.g., `8d29a...`). You search your server logs for that ID and instantly see every single log entry for that exact request!

#### 6. Beginner Explanation
When you check your coat at a museum, they give you a claim ticket with a number on it. If your coat is lost, you give them the number, and they find it immediately. The correlation ID is that claim ticket number for HTTP requests.

---

### File 53: `src/pkg/email/mailInterface.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/email/mailInterface.ts`
- **File Name:** `mailInterface.ts`
- **Responsibility:** Abstract interface contract (`MailProvider`) for sending emails.
- **Why This File Exists:** Enforces the **Dependency Inversion Principle (DIP)**. The application only depends on `sendEmail()`, allowing the underlying transport to be swapped at will.
- **Architectural Layer:** Infrastructure Contract Layer.

#### 2. Imports Explanation
- None (pure TypeScript interface).

#### 3. Code Explanation
- **`interface MailProvider`:**
  - `sendEmail(email: string, subject: string, html: string): Promise<void>`

#### 4. File Connections
- **Implemented by:** `src/pkg/email/nodeMailer.ts`, `src/pkg/email/mailjet.ts`.
- **Used by:** `src/lib/email/initEmail.ts`, `src/app/auth/service/auth.service.ts`.

#### 5. Practical Example
`authService` has a property `private mailProvider: MailProvider`. It calls `this.mailProvider.sendEmail(email, "Verify Your Account", html)` without knowing or caring whether Nodemailer or Mailjet is actually delivering it.

#### 6. Beginner Explanation
A universal postal standard. Anything that delivers messages must have a slot for the recipient's address, a subject line, and the letter body.

---

### File 54: `src/pkg/email/mailjet.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/email/mailjet.ts`
- **File Name:** `mailjet.ts`
- **Responsibility:** Concrete Mailjet API email adapter implementing `MailProvider`.
- **Why This File Exists:** Sends emails via Mailjet's REST API (v3.1) over HTTPS, avoiding cloud SMTP port blocks (such as AWS EC2 blocking port 25).
- **Architectural Layer:** Infrastructure / Adapter Layer.

#### 2. Imports Explanation
- `import Mailjet from "node-mailjet"`: Official Mailjet SDK.
- `import { MailProvider } from "./mailInterface"`: Abstract contract.

#### 3. Code Explanation
- **Class `MailJetProvider implements MailProvider`:**
  - Initializes `new Mailjet({ apiKey, apiSecret })` only if credentials are provided.
  - If keys are missing, logs a warning and skips dispatching gracefully rather than crashing.
  - `sendEmail`: Dispatches messages via Mailjet's `post("send", { version: "v3.1" })`.

#### 4. File Connections
- **Depends on:** `src/pkg/email/mailInterface.ts`.
- **Used by:** `src/lib/email/initEmail.ts`.

#### 5. Practical Example
In cloud staging environments, `MailJetProvider` sends verification emails through Mailjet's HTTP API.

#### 6. Beginner Explanation
The courier that delivers mail by air (HTTP API) rather than driving a postal truck down the highway (SMTP).

---

### File 55: `src/pkg/email/nodeMailer.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/email/nodeMailer.ts`
- **File Name:** `nodeMailer.ts`
- **Responsibility:** Concrete Nodemailer SMTP email adapter implementing `MailProvider`.
- **Why This File Exists:** Sends emails over standard SMTP (Gmail, Outlook, Amazon SES SMTP, Mailtrap).
- **Architectural Layer:** Infrastructure / Adapter Layer.

#### 2. Imports Explanation
- `import nodemailer, { Transporter } from "nodemailer"`: Standard Node.js email client.
- `import { config } from "../../lib/config/env"`: Reads SMTP host, port, credentials.
- `import { MailProvider } from "./mailInterface"`: Abstract contract.

#### 3. Code Explanation
- **Class `NodeMailerProvider implements MailProvider`:**
  - `this.transporter = nodemailer.createTransport({ host, port, secure, auth })`
  - `sendEmail(email, subject, html)`: Calls `this.transporter.sendMail({ from, to, subject, html })`.

#### 4. File Connections
- **Depends on:** `src/pkg/email/mailInterface.ts`, `src/lib/config/env.ts`.
- **Used by:** `src/lib/email/initEmail.ts`, `src/lib/email/nodeMailer.ts`.

#### 5. Practical Example
In local development, `NodeMailerProvider` connects to Mailtrap on port 587 to capture verification emails in a sandbox inbox.

#### 6. Beginner Explanation
The traditional postal truck that connects to a mail server (SMTP) and hands over the letter.

---

### File 56: `src/pkg/fileValidation/fileValidation.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/fileValidation/fileValidation.ts`
- **File Name:** `fileValidation.ts`
- **Responsibility:** Security middleware validating uploaded file types by inspecting their true binary headers (**Magic Numbers**), rather than trusting file extensions or MIME headers.
- **Why This File Exists:** Prevents file upload spoofing attacks where an attacker renames malicious executable code (`virus.exe` or `shell.php`) to `image.jpg` and uploads it.
- **Architectural Layer:** Middleware / Security Layer.

#### 2. Imports Explanation
- `import fs from "fs"`: File system module to read the uploaded file buffer.
- `import { Request, Response, NextFunction } from "express"`: Middleware types.
- `import { AppError } from "../../lib/error/AppError"`: Custom error class.

#### 3. Code Explanation
- **`fileValidation(allowedTypes)`:**
  1. Inspects `req.file`. If absent, calls `next(new AppError("No file uploaded", 400))`.
  2. Reads the binary buffer from disk: `fs.readFileSync(req.file.path)`.
  3. Dynamically imports ESM `file-type` module and inspects the binary bytes:
     ```typescript
     const result = await fileTypeModule.fileTypeFromBuffer(buffer);
     const mime = result?.mime;
     ```
  4. If `mime` is missing or not in `allowedTypes` (e.g. not `image/png` or `image/jpeg`), rejects with `new AppError("Invalid file type", 400)`.
  5. If valid, calls `next()`.

#### 4. File Connections
- **Depends on:** `src/lib/error/AppError.ts`.
- **Used by:** Profile picture and post image upload routes.

#### 5. Practical Example
An attacker renames a Windows `.exe` to `avatar.png` and uploads it. The server reads the first bytes (`4D 5A`, the signature for DOS/PE executables). The middleware recognizes it is NOT a PNG (`89 50 4E 47`) and blocks it immediately with a 400 error!

#### 6. Beginner Explanation
Imagine someone puts a rock inside a cereal box and writes "Frosted Flakes" on the outside. A lazy inspector looks at the label and lets it through. This file opens the box, looks inside at the actual contents (binary signature), and rejects it if it's not real cereal.

---

### File 57: `src/pkg/logger/logger.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/logger/logger.ts`
- **File Name:** `logger.ts`
- **Responsibility:** Structured JSON logger with timestamping, log levels (`info`, `error`, `warn`, `debug`), Error object serialization, and **Circular Reference Protection**.
- **Why This File Exists:** In production clouds (AWS CloudWatch, Datadog), plain text logs cannot be easily queried or filtered. Structured JSON logs allow automated indexing. Furthermore, standard `JSON.stringify` crashes on circular references (like Express `req` objects); this logger guarantees it never crashes.
- **Architectural Layer:** Infrastructure / Observability Layer.

#### 2. Imports Explanation
- None (pure TypeScript/Node.js).

#### 3. Code Explanation
- **`serialize(value)`:** Extracts `name`, `message`, `statusCode`, `stack`, and `details` from Error instances (standard `JSON.stringify(new Error())` produces `{}`!).
- **`safeStringify(obj)`:**
  - Uses a `WeakSet` to track visited objects.
  - If an object is seen more than once, replaces it with `"[Circular]"` instead of throwing `TypeError: Converting circular structure to JSON`.
- **Class `Logger` (Singleton):**
  - Methods: `info(msg, meta)`, `error(msg, meta)`, `warn(msg, meta)`, `debug(msg, meta)`.
  - Emits JSON strings to standard output with timestamps and severity levels.
- `export const logger = new Logger()`

#### 4. File Connections
- **Used by:** `src/lib/error/errorhandler.ts`, `src/app.ts`, across the entire project.

#### 5. Practical Example
When an error occurs:
```json
{"level":"error","msg":"Login failed","name":"AppError","statusCode":401,"timestamp":1700000000}
```
Cloud monitoring systems parse this JSON and trigger automated alerts when error counts spike.

#### 6. Beginner Explanation
A high-tech flight recorder (black box) for our server. Instead of scribbling messy handwriting, it writes clean, formatted logs and has special safeguards so it never jams, even when logging complex objects.

---

### File 58: `src/pkg/utils/time.ts`

#### 1. File Information
- **Full Path:** `b:/Social_Media_App/src/pkg/utils/time.ts`
- **File Name:** `time.ts`
- **Responsibility:** Time unit conversion helper functions (`toMins`, `toSeconds`).
- **Why This File Exists:** Eliminates "magic numbers" and calculation bugs when setting cache TTLs (seconds), timeouts (milliseconds), and cookie durations.
- **Architectural Layer:** Utilities Layer.

#### 2. Imports Explanation
- None (pure TypeScript).

#### 3. Code Explanation
- `type TimeUnit = "seconds" | "minutes" | "hours" | "days"`
- **`toMins(time, unit)`:** Returns duration in milliseconds.
- **`toSeconds(time, unit)`:** Returns duration in seconds (ideal for Redis TTLs).

#### 4. File Connections
- **Used by:** Caching helpers, cookie expiration setters, token expiry helpers.

#### 5. Practical Example
Instead of writing `3600` for a 1-hour cache TTL, you write `toSeconds(1, "hours")`, making the code clean and self-documenting.

#### 6. Beginner Explanation
A unit converter for time, just like converting inches to centimeters or miles to kilometers.

---

## 2.10 Root Configuration Files

### `package.json`
- **Full Path:** `b:/Social_Media_App/package.json`
- **Responsibility:** Declares project manifest, metadata, execution scripts (`"dev": "tsx watch src/server.ts"`), production dependencies, and development dependencies.
- **Why This File Exists:** Node.js package standard defining dependencies and scripts.

### `tsconfig.json`
- **Full Path:** `b:/Social_Media_App/tsconfig.json`
- **Responsibility:** Configures the TypeScript compiler (`tsc`). Sets `rootDir: ./src`, `outDir: ./dist`, `module: nodenext`, `target: esnext`, and strict flags (`exactOptionalPropertyTypes: true`, `noUncheckedIndexedAccess: true`).
- **Why This File Exists:** Controls how TypeScript checks types and compiles to JavaScript.

### `.env`
- **Full Path:** `b:/Social_Media_App/.env`
- **Responsibility:** Contains local environment variable overrides (e.g. `PORT=3000`, `DB_URL=...`).
- **Why This File Exists:** Keeps sensitive credentials out of source code repositories.

### `index.js`
- **Full Path:** `b:/Social_Media_App/index.js`
- **Responsibility:** Unused starter file containing `console.log('Happy developing ✨')`.
- **Why This File Exists:** Initial placeholder created when running `npm init`. Can be safely deleted or pointed to `dist/server.js` for production startup.


---

# PHASE 3: COMPLETE APPLICATION STARTUP LIFECYCLE

---

## 3.1 Chronological Initialization Order

The application startup process follows a strict, sequential pipeline. Below is the exact execution timeline from the moment a developer types `npm run dev` until the operating system begins accepting incoming TCP connections on port 3000:

```
[1] npm run dev
      |
      v
[2] tsx watch src/server.ts (Node.js Process Spawned)
      |
      v
[3] src/server.ts (Top-Level Execution Begins)
      |
      +---> [4] src/lib/config/env.ts (dotenv.config() executes)
      |
      +---> [5] src/lib/db/connections.ts (Mongoose module loaded)
      |
      +---> [6] src/lib/email/initEmail.ts (Email providers loaded)
      |
      +---> [7] src/app.ts (createApp() function defined)
                  |
                  +---> Global Middlewares Registered (json, urlencoded, correlationId, logger)
                  |
                  +---> src/routes.ts mounted at /api/v1
                  |       |
                  |       +---> /auth     -> src/app/auth/router/Posts.Users.auth.router.ts
                  |       +---> /user     -> src/app/user/router/Posts.Users.auth.router.ts
                  |       +---> /posts    -> src/app/posts/Posts.Users.auth.router.ts
                  |       +---> /comments -> src/app/comments/router/Posts.Users.auth.router.ts
                  |
                  +---> 404 Catch-All Handler registered
                  |
                  +---> Global errorHandler registered (4 parameters)
      |
      v
[8] bootstrap() Async Function Invocation
      |
      +---> await connectDB() (MongoDB connection established via Mongoose)
      |
      +---> initEmail() (Active email transport configured: Nodemailer or Mailjet)
      |
      +---> const app = createApp() (Fresh Express instance ready)
      |
      +---> const server = app.listen(config.port) (TCP Socket opened on Port 3000)
      |
      +---> Register OS Signal Traps (process.on("SIGTERM"), process.on("SIGINT"))
      |
      v
[9] Server Ready & Listening for HTTP Requests
```

---

## 3.2 Detailed Step-by-Step Execution Trace

### Step 1: Terminal Command Execution
- **Command:** `npm run dev`
- **File:** `package.json`
- **Mechanics:** npm parses `package.json` scripts and locates `"dev": "tsx watch src/server.ts"`. It spawns a Node.js child process executing the `tsx` binary.
- **Role of `tsx`:** `tsx` is an esbuild-powered TypeScript execution engine. It intercepts file reads, transpiles TypeScript files into ECMAScript in-memory without emitting `.js` files to disk, and monitors the file system in watch mode to automatically reload on code changes.

### Step 2: Module Resolution & Top-Level Imports in `src/server.ts`
Before any function executes, Node.js recursively resolves and evaluates all top-level `import` statements in `server.ts`:
1. **`src/lib/config/env.ts`:**
   - Calls `dotenv.config()`, reading the `.env` file at the project root.
   - Populates `process.env`.
   - Constructs the frozen `config` object with default fallbacks (e.g. `PORT = 3000`).
2. **`src/lib/db/connections.ts`:**
   - Loads the Mongoose library.
   - Defines `connectDB()` and `disconnectDB()`.
3. **`src/lib/email/initEmail.ts`:**
   - Evaluates `config.mail.provider` and prepares the factory for email transport creation.
4. **`src/app.ts`:**
   - Loads Express, middleware definitions, routing hubs, and error boundaries.

### Step 3: Express Pipeline Assembly in `src/app.ts` (`createApp()`)
When `createApp()` is called inside `bootstrap()`:
1. `const app = express()`: Allocates the core Express application instance.
2. **Global Middleware 1: `express.json()`:**
   - Intercepts incoming requests with `Content-Type: application/json`.
   - Buffers raw network streams and parses them into a JavaScript object at `req.body`.
3. **Global Middleware 2: `express.urlencoded({ extended: true })`:**
   - Parses URL-encoded form submissions using the `qs` library.
4. **Global Middleware 3: `correlationId` (`src/pkg/correlation/correlationId.ts`):**
   - Calls `crypto.randomUUID()` to generate a UUID v4.
   - Sets `req.correlationId = id`.
   - Injects the header `X-Correlation-ID: id` on the outgoing response.
5. **Global Middleware 4: Request Logger:**
   - Logs incoming HTTP method, URL, and correlation ID via `logger.info()`.
6. **API Route Mounting (`src/routes.ts`):**
   - Executes `app.use("/api/v1", rootRouter)`.
   - Mounts `/auth` &rarr; `authRouter`.
   - Mounts `/user` &rarr; `userRouter`.
   - Mounts `/posts` &rarr; `postRouter`.
   - Mounts `/comments` &rarr; `commentRouter`.
7. **404 Catch-All Middleware:**
   - Registered immediately after `rootRouter`.
   - Any request that did not match an existing endpoint falls into:
     ```typescript
     app.use((req, res, next) => {
         next(new AppError("Route not found", 404));
     });
     ```
8. **Global Error Boundary (`src/lib/error/errorhandler.ts`):**
   - Registered as the final middleware: `app.use(errorHandler)`.
   - Express detects its 4-parameter signature `(err, req, res, next)` and registers it as the dedicated exception handler.

### Step 4: Database Connection (`src/lib/db/connections.ts`)
- Inside `bootstrap()`, the line `await connectDB()` is reached.
- Calls `mongoose.connect(config.db.url)`.
- Mongoose initializes internal connection pools (default 10 sockets), handles MongoDB wire protocol handshakes, and emits the `"open"` event.
- Console displays: `MongoDB Connected Successfully`.

### Step 5: Email Transport Initialization (`src/lib/email/initEmail.ts`)
- Inside `bootstrap()`, `initEmail()` is called.
- Checks `config.mail.provider`. If `"mailjet"`, verifies API keys; otherwise initializes `NodeMailerProvider` with SMTP settings.
- Transporter is ready in memory to send verification emails.

### Step 6: HTTP Server Initialization & Socket Binding
- `const server = app.listen(config.port, () => { ... })` executes.
- Node.js makes an operating system system call (`bind` and `listen`) requesting the OS kernel to assign incoming TCP connections on port 3000 to this process.
- Console displays: `Server is running on port 3000`.

### Step 7: Process Termination Signal Trapping
- Registers listeners for `SIGINT` (Ctrl+C from keyboard) and `SIGTERM` (kill signal from Docker/Kubernetes):
  ```typescript
  process.on("SIGTERM", () => {
      server.close(async () => {
          await disconnectDB();
          process.exit(0);
      });
  });
  ```
- The application is now running, fully initialized, and awaiting incoming client traffic.

---

## 3.3 Failure Modes & Recovery Strategies

| Failure Scenario | Step Where Failure Occurs | System Behavior | Recovery / Result |
| :--- | :--- | :--- | :--- |
| **Missing / Malformed `.env`** | Step 2 (`env.ts`) | `dotenv` fails to find file or variables. | `env.ts` provides fallback defaults (`PORT=3000`, `DB_URL=mongodb://...`). App continues. |
| **MongoDB Offline / Port Blocked** | Step 4 (`connectDB()`) | `mongoose.connect()` rejects after timeout. | Caught by `bootstrap().catch()`. Error logged to console, process exits with code 1 (`process.exit(1)`). Prevents serving broken traffic. |
| **Port 3000 Already in Use** | Step 6 (`app.listen()`) | OS kernel emits `EADDRINUSE` error event. | Node process emits uncaught error and crashes immediately. Developer must free the port or change `PORT` in `.env`. |
| **Redis Offline on Startup** | Background (`redis.ts`) | `lazyConnect: true` prevents crash. `client.connect().catch()` logs error. | App boots successfully. `withCache` detects cache miss or error and falls back to querying MongoDB directly! |
| **Email Credentials Missing** | Step 5 (`initEmail.ts`) | `MailJetProvider` or `NodeMailer` logs warning. | Server boots normally. If a user registers, email is skipped with a logged warning rather than crashing the server. |

---

# PHASE 4: COMPLETE HTTP REQUEST LIFECYCLE

---

## 4.1 Request 1: User Registration Flow

### Scenario
A new visitor fills out the registration form on the frontend and clicks "Sign Up".

### 1. Client HTTP Request
- **Method & URL:** `POST /api/v1/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body:**
  ```json
  {
    "userName": "AlexDev",
    "email": "alex@example.com",
    "password": "StrongPassword123!",
    "gender": "male",
    "phoneNumber": "+1234567890"
  }
  ```

### 2. Execution Trace Through Layers
1. **Network & Express:**
   - TCP packet arrives on port 3000. Express routes it into the pipeline.
2. **Global Middlewares:**
   - `express.json()` parses the JSON buffer into `req.body`.
   - `correlationId` generates UUID `e4a2...`, sets `req.correlationId`, and writes `X-Correlation-ID: e4a2...`.
   - Custom logger prints: `[POST] /api/v1/auth/register - e4a2...`.
3. **Routing (`src/routes.ts` &rarr; `src/app/auth/router/auth.router.ts`):**
   - Matches prefix `/api/v1`, forwards to `rootRouter`.
   - Matches `/auth`, forwards to `authRouter`.
   - Matches `/register`, executes `authController.register`.
4. **Controller (`src/app/auth/controller/auth.controller.ts`):**
   - Calls `validateBody(registerDto, req.body)`.
   - Zod checks username length, email formatting, password length (\(\ge 6\)), and gender enum.
   - Data passes validation. Controller calls `this.authService.registerUser(data)`.
5. **Business Service (`src/app/auth/service/auth.service.ts`):**
   - Calls `authRepository.findUserByEmail("alex@example.com")`.
   - Repository queries MongoDB `users.findOne({ email: "alex@example.com" })`.
   - Result is `null` (email is available).
   - Calls `hashPassword("StrongPassword123!")` in `hashPas.ts` &rarr; bcrypt generates `$2b$10$...`.
   - Calls `authRepository.createUser(...)` &rarr; saves new user document in MongoDB with `isVerified: false`.
   - Calls `generateOtpEmail()` &rarr; produces 6-digit code `"582910"`.
   - Calls `otpRepository.createOtp("alex@example.com", "582910", now + 10 mins)`.
   - OTP saved in MongoDB `otps` collection with TTL index.
   - Calls `this.mailProvider.sendEmail("alex@example.com", "Verify Account", "<h1>582910</h1>")` asynchronously.
6. **Controller Response:**
   - Controller sends HTTP `201 Created` with JSON:
     ```json
     {
       "status": "success",
       "message": "User registered successfully. Please verify your email with the OTP code sent."
     }
     ```

---

## 4.2 Request 2: User Login Flow

### Scenario
An existing, verified user logs in with email and password.

### 1. Client HTTP Request
- **Method & URL:** `POST /api/v1/auth/login`
- **Body:**
  ```json
  {
    "email": "alex@example.com",
    "password": "StrongPassword123!"
  }
  ```

### 2. Execution Trace Through Layers
1. **Middlewares:** Parsed by `express.json()`, assigned correlation ID.
2. **Controller:** `validateBody(loginDto, req.body)` passes. Calls `authService.login(data)`.
3. **Service (`auth.service.ts`):**
   - Calls `authRepository.findUserByEmail("alex@example.com")`.
   - Returns user document from MongoDB.
   - Calls `comparePassword("StrongPassword123!", user.password)` via `hashPas.ts`.
   - Bcrypt compares in constant time &rarr; returns `true`.
   - Checks `user.isVerified`. If `false`, throws `AppError("Please verify your email", 403)`. It is `true`.
   - Calls `tokenService.createTokenPair(user)`:
     - Generates 15-minute Access Token signed with `config.jwt.secret`.
     - Generates cryptographically random 64-character Refresh Token string.
     - Hashes raw refresh token using SHA-256.
     - Saves token hash, `family: uuid()`, and `expiresAt: now + 7 days` in MongoDB `refresh_tokens` collection.
4. **Controller Cookie & Response:**
   - Writes `refreshToken` into an `httpOnly`, `secure`, `sameSite: "strict"` cookie:
     ```typescript
     res.cookie("refreshToken", tokens.refreshToken, {
         httpOnly: true,
         secure: true,
         sameSite: "strict",
         maxAge: 7 * 24 * 60 * 60 * 1000,
     });
     ```
   - Returns HTTP `200 OK` with JSON:
     ```json
     {
       "status": "success",
       "message": "Login successful",
       "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
     }
     ```

---

## 4.3 Request 3: Authentication & Authorization via `authGuard`

### Scenario
Client requests the authenticated user's profile: `GET /api/v1/auth/me`.

### Execution Trace
1. **Client Request:**
   - Header: `Authorization: Bearer eyJhbGciOiJIUzI1Ni...`
2. **Middleware Execution (`src/lib/Middleware`):**
   - Reads `req.headers.authorization`.
   - Splits on space &rarr; extracts raw token string.
   - Executes `jwt.verify(token, config.jwt.secret)`.
   - Decodes payload:
     ```json
     {
       "sub": "654c1f77bcf86cd799439011",
       "email": "alex@example.com",
       "role": "user",
       "iat": 1700000000,
       "exp": 1700000900
     }
     ```
   - Injects payload: `req.user = decoded as AuthUserPayload`.
   - Calls `next()`.
3. **Controller Execution:**
   - `authController.getProfile` reads `req.user.sub` directly with full TypeScript autocompletion and safety.
   - Returns user details.

---

## 4.4 Request 4: Refresh Token Rotation (RTR) & Reuse Detection

### Scenario
The client's 15-minute access token has expired. The client sends its refresh token to obtain a new token pair.

### Execution Trace
1. **Client Request:** `POST /api/v1/auth/refresh-token` (Sends `refreshToken` cookie).
2. **Controller:** Extracts token from cookie, passes to `tokenService.rotateRefreshToken(rawToken)`.
3. **Service Logic (`src/app/auth/service/token.service.ts`):**
   - Hashes `rawToken` with SHA-256: `hash = sha256(rawToken)`.
   - Queries MongoDB: `refreshTokenRepo.findByTokenHash(hash)`.
   - **Case A: Token Valid (Normal Rotation):**
     - `token.revokedAt` is `null` and `token.expiresAt > now`.
     - Marks old token as revoked: `token.revokedAt = new Date()`.
     - Issues a NEW access token and a NEW refresh token under the SAME `family: token.family`.
     - Saves new token hash in MongoDB.
     - Controller updates cookie and returns new access token.
   - **Case B: Token Reuse Detected (Security Breach!):**
     - An attacker intercepted an old refresh token that was already rotated (`token.revokedAt !== null`).
     - `tokenService` immediately identifies a token replay attack!
     - Calls `refreshTokenRepo.revokeFamily(token.family)` &rarr; **revokes all tokens in that family immediately**, kicking both the attacker and the legitimate user out of the session.
     - Throws `new AppError("Invalid or compromised refresh token", 401)`.

---

## 4.5 Request 5: Logout Flow & Session Revocation

### Scenario
User clicks "Log Out" in the application.

### Current Implementation Status & Trace
- **Route:** `POST /api/v1/auth/logout` (or cookie clearing endpoint).
- **Execution:**
  1. The controller receives the logout request.
  2. Clears the `refreshToken` HTTP cookie by setting `res.clearCookie("refreshToken")`.
  3. If a refresh token is supplied in the request, `refreshTokenRepo.revokeToken()` sets `revokedAt = new Date()`, rendering the token permanently dead in MongoDB.
  4. Responds with HTTP `200 OK`:
     ```json
     { "status": "success", "message": "Logged out successfully" }
     ```

---

## 4.6 Request 6: Protected Resource Access (`GET /api/v1/user/profile`)

### Scenario
Authenticated user requests their profile settings.

### Execution Trace
1. **Client sends:** `GET /api/v1/user/profile` with Bearer JWT.
2. `routes.ts` routes to `userRouter` (`src/app/user/router/Users.route.ts`).
3. `authGuard` runs: verifies JWT, sets `req.user = { sub: "654c1f..." }`, calls `next()`.
4. `userController.getProfile` runs: extracts `req.user.sub`.
5. Calls `userService.getProfile(req.user.sub)`.
6. `userRepository.findById(userId)` queries MongoDB `users` collection.
7. `userService` strips `password` field from user object.
8. Responds with HTTP `200 OK` and sanitized profile JSON.

---

## 4.7 Request 7: Cache-Aside Flow with Redis (`withCache`)

### Scenario
A high-traffic query (e.g. fetching recent public posts) is executed using the `withCache` wrapper.

### Execution Trace
```typescript
const posts = await withCache("posts:feed:recent", 60, () => postRepository.findRecentPosts());
```
1. `withCache` calls `cacheProvider.get("posts:feed:recent")`.
2. **First Request (Cache Miss):**
   - Redis returns `null`.
   - `fetcher()` executes `postRepository.findRecentPosts()`, which queries MongoDB (takes ~150ms).
   - `cacheProvider.set("posts:feed:recent", JSON.stringify(posts), 60)` stores the JSON string in Redis memory with a 60-second TTL.
   - Result returned to user.
3. **Second Request within 60s (Cache Hit):**
   - `withCache` calls `cacheProvider.get("posts:feed:recent")`.
   - Redis returns the cached JSON string directly from RAM (takes ~2ms).
   - `JSON.parse()` executes and returns the data immediately, bypassing MongoDB entirely!

---

## 4.8 Request 8: Secure File Upload with Magic Number Validation

### Scenario
A user uploads an image file as their avatar (`POST /api/v1/user/avatar`).

### Execution Trace
1. Client sends multipart form-data containing binary file data.
2. Multer parses multipart stream and saves temporary file to disk.
3. **`fileValidation(["image/png", "image/jpeg"])` middleware executes:**
   - Reads `req.file.path`.
   - Reads file buffer via `fs.readFileSync(filePath)`.
   - Inspects the first binary bytes (Magic Numbers).
   - If bytes match `89 50 4E 47` (PNG) or `FF D8 FF` (JPEG), validation passes &rarr; calls `next()`.
   - If bytes match an executable (`4D 5A`) or shell script, rejects with `new AppError("Invalid file type", 400)`.
4. Controller receives validated image and moves it to permanent cloud/disk storage.

---

## 4.9 Request 9: Email & OTP Verification Flow

### Scenario
User receives their 6-digit OTP code `"582910"` in their email and submits it: `POST /api/v1/auth/verify-otp`.

### Execution Trace
1. **Client Request:**
   ```json
   {
     "email": "alex@example.com",
     "code": "582910"
   }
   ```
2. `authController.verifyOtp` validates body with `verifyOtpDto`.
3. Calls `authService.verifyOtp(data)`.
4. Service queries `otpRepository.findValidOtp("alex@example.com", "582910")`.
5. Repository queries MongoDB: `{ email, code, isDone: false, expiredAt: { $gt: new Date() } }`.
6. Record found!
7. Service marks OTP as used: `otpRepository.markOtpAsUsed(otp._id)`.
8. Service updates user: `authRepository.updateUserVerification("alex@example.com", true)`.
9. Responds with HTTP `200 OK`:
   ```json
   {
     "status": "success",
     "message": "Email verified successfully. You may now log in."
   }
   ```


---

# PHASE 5: ARCHITECTURE DIAGRAMS (MERMAID)

---

## Diagram 1: Complete Project Architecture

```mermaid
flowchart TD
    Client["Client (Browser / Mobile / Postman)"] -->|"HTTP Requests"| Server["src/server.ts (Process Entry Point)"]
    Server --> ExpressApp["src/app.ts (createApp Factory)"]

    subgraph GlobalMiddlewares["Global Middlewares Pipeline"]
        JSONParser["express.json() (Body Parsing)"]
        URLEncoded["express.urlencoded()"]
        CorrID["src/pkg/correlation/correlationId.ts (UUID v4)"]
        ReqLogger["Logger Middleware"]
        JSONParser --> URLEncoded --> CorrID --> ReqLogger
    end

    ExpressApp --> GlobalMiddlewares
    GlobalMiddlewares --> CentralRouter["src/routes.ts (/api/v1)"]

    subgraph DomainRouters["Domain Feature Routing"]
        AuthRoute["src/app/auth/router/Posts.Users.auth.router.ts (/auth)"]
        UserRoute["src/app/user/router/Posts.Users.auth.router.ts (/user)"]
        PostRoute["src/app/posts/Posts.Users.auth.router.ts (/posts)"]
        CommentRoute["src/app/comments/router/Posts.Users.auth.router.ts (/comments)"]
    end

    CentralRouter --> AuthRoute
    CentralRouter --> UserRoute
    CentralRouter --> PostRoute
    CentralRouter --> CommentRoute

    subgraph SecurityGuards["Security Middlewares"]
        AuthGuard["src/lib/auth/authGuard.ts (JWT Verification)"]
        FileCheck["src/pkg/fileValidation/fileValidation.ts (Magic Bytes)"]
    end

    AuthRoute -.-> AuthGuard
    UserRoute -.-> AuthGuard
    PostRoute -.-> AuthGuard

    subgraph Controllers["Controller Presentation Layer"]
        AuthController["src/app/auth/controller/auth.controller.ts"]
        UserController["src/app/user/controller/user.controller.ts"]
        PostController["src/app/posts/post.controller.ts"]
        CommentController["src/app/comments/controller/comments.controller.ts"]
    end

    AuthRoute --> AuthController
    UserRoute --> UserController
    PostRoute --> PostController
    CommentRoute --> CommentController

    subgraph Services["Domain Business Services Layer"]
        AuthService["src/app/auth/service/auth.service.ts"]
        TokenService["src/app/auth/service/token.service.ts"]
        UserService["src/app/user/service/user.service.ts"]
        PostService["src/app/posts/post.service.ts"]
        CommentService["src/app/comments/services/comments.service.ts"]
    end

    AuthController --> AuthService
    AuthController --> TokenService
    UserController --> UserService
    PostController --> PostService
    CommentController --> CommentService

    subgraph Repositories["Data Access Repositories Layer"]
        AbstractRepo["src/app/abstract.ts (AbstractRepository)"]
        AuthRepo["src/app/auth/repository/auth.repository.ts"]
        OTPRepo["src/app/auth/repository/otp.repository.ts"]
        RefreshRepo["src/app/auth/repository/refreshToken.repository.ts"]
        UserRepo["src/app/user/repository/user.repository.ts"]
        PostRepo["src/app/posts/post.repository.ts"]
        CommentRepo["src/app/comments/repository/comments.repository.ts"]
    end

    AbstractRepo -.-> UserRepo
    AbstractRepo -.-> PostRepo
    AbstractRepo -.-> CommentRepo

    AuthService --> AuthRepo
    AuthService --> OTPRepo
    TokenService --> RefreshRepo
    UserService --> UserRepo
    PostService --> PostRepo
    CommentService --> CommentRepo

    subgraph Persistence["Persistence & Infrastructure Layer"]
        MongoDB[(MongoDB Database)]
        RedisCache[(Redis In-Memory Cache)]
        EmailService["Email Transport (Nodemailer / Mailjet)"]
        GoogleOAuth["Google OAuth2 Servers"]
    end

    AuthRepo --> MongoDB
    OTPRepo --> MongoDB
    RefreshRepo --> MongoDB
    UserRepo --> MongoDB
    PostRepo --> MongoDB
    CommentRepo --> MongoDB

    AuthService -.-> EmailService
    AuthService -.-> GoogleOAuth
    PostService -.-> RedisCache

    subgraph ErrorPipeline["Global Error Pipeline"]
        CatchAll["404 Catch-All Handler"]
        ErrorHandler["src/lib/error/errorhandler.ts"]
    end

    CentralRouter --> CatchAll --> ErrorHandler
    Controllers -.->|"throw AppError"| ErrorHandler
    ErrorHandler -->|"Formatted JSON Error Response"| Client
```

### Explanation of Diagram 1
Diagram 1 illustrates the strict separation of concerns across layers. Requests enter through the top, pass through global parsing and tracing middlewares, branch into feature routers, encounter security guards (`authGuard`), invoke controllers, trigger business logic in services, query the database through repositories, and return back up the stack. All errors throughout the system bubble into the centralized error boundary (`errorhandler.ts`).

---

## Diagram 2: Application Startup Flow

```mermaid
sequenceDiagram
    autonumber
    actor Developer
    participant Terminal as "Terminal (npm run dev)"
    participant TSX as "tsx Execution Engine"
    participant Server as "src/server.ts"
    participant Env as "src/lib/config/env.ts"
    participant DB as "src/lib/db/connections.ts"
    participant Email as "src/lib/email/initEmail.ts"
    participant App as "src/app.ts (createApp)"
    participant Mongo as "MongoDB Server"

    Developer->>Terminal: Execute npm run dev
    Terminal->>TSX: Spawn tsx watch src/server.ts
    TSX->>Server: Evaluate top-level imports
    Server->>Env: Load dotenv.config()
    Env-->>Server: Freeze config object (PORT, DB_URL, etc.)
    Server->>Server: Execute bootstrap()
    Server->>DB: Call connectDB()
    DB->>Mongo: mongoose.connect(config.db.url)
    Mongo-->>DB: Connection established (Socket Open)
    DB-->>Server: Log "MongoDB Connected Successfully"
    Server->>Email: Call initEmail()
    Email-->>Server: Active MailProvider ready
    Server->>App: Call createApp()
    App->>App: Register express.json(), correlationId, routes, errorHandler
    App-->>Server: Return configured Express application instance
    Server->>Server: app.listen(config.port, callback)
    Server-->>Terminal: Log "Server is running on port 3000"
    Server->>Server: Register SIGINT and SIGTERM OS signal traps
```

### Explanation of Diagram 2
Diagram 2 outlines the chronological startup flow. Notice that MongoDB connection and Email transport verification occur *before* the HTTP socket is opened with `app.listen()`. This ensures that the server never accepts incoming network traffic until all underlying dependencies are healthy and verified.

---

## Diagram 3: Registration Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Express as "Express Pipeline"
    participant Router as "Auth Router (Posts.Users.auth.router.ts)"
    participant Controller as "AuthController"
    participant DTO as "validateBody(registerDto)"
    participant Service as "AuthServices"
    participant Bcrypt as "hashPassword(hashPas.ts)"
    participant AuthRepo as "AuthRepository"
    participant OTPGen as "generateOtpEmail()"
    participant OTPRepo as "OtpRepository"
    participant Email as "MailProvider (sendEmail)"
    participant Mongo as "MongoDB"

    Client->>Express: POST /api/v1/auth/register (JSON Payload)
    Express->>Router: Forward to /register
    Router->>Controller: Call controller.register(req, res, next)
    Controller->>DTO: validateBody(registerDto, req.body)
    DTO-->>Controller: Sanitized RegisterDto data
    Controller->>Service: registerUser(data)
    Service->>AuthRepo: findUserByEmail(email)
    AuthRepo->>Mongo: users.findOne({ email })
    Mongo-->>AuthRepo: null (Email available)
    AuthRepo-->>Service: null
    Service->>Bcrypt: hashPassword(password)
    Bcrypt-->>Service: Hashed password string ($2b$10$...)
    Service->>AuthRepo: createUser({ ...data, password: hash, isVerified: false })
    AuthRepo->>Mongo: users.insertOne(...)
    Mongo-->>AuthRepo: Created user document
    AuthRepo-->>Service: User entity
    Service->>OTPGen: generateOtpEmail()
    OTPGen-->>Service: "582910" (6-digit code)
    Service->>OTPRepo: createOtp(email, "582910", now + 10m)
    OTPRepo->>Mongo: otps.insertOne({ expiredAt: TTL })
    Mongo-->>OTPRepo: Stored OTP document
    Service->>Email: sendEmail(email, "Verify", "582910") (Async dispatch)
    Service-->>Controller: Registration success result
    Controller-->>Client: HTTP 201 Created { message: "User registered successfully" }
```

### Explanation of Diagram 3
Diagram 3 tracks the registration lifecycle. It highlights how the controller immediately validates the request schema with Zod, checks for email collision, securely hashes the password via bcrypt, persists the unverified user, generates a temporary OTP with a MongoDB TTL index, dispatches the email asynchronously, and returns an HTTP 201 response.

---

## Diagram 4: Login Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as "AuthController"
    participant Service as "AuthServices"
    participant Bcrypt as "comparePassword(hashPas.ts)"
    participant TokenSvc as "TokenService"
    participant RefreshRepo as "RefreshTokenRepository"
    participant Mongo as "MongoDB"

    Client->>Controller: POST /api/v1/auth/login { email, password }
    Controller->>Service: login(data)
    Service->>Mongo: users.findOne({ email })
    Mongo-->>Service: User document (with stored password hash)
    Service->>Bcrypt: comparePassword(inputPassword, storedHash)
    Bcrypt-->>Service: true (Password Matches)
    Service->>Service: Check isVerified === true
    Service->>TokenSvc: createTokenPair(user)
    TokenSvc->>TokenSvc: jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' })
    TokenSvc->>TokenSvc: Generate raw refresh token string & sha256(raw)
    TokenSvc->>RefreshRepo: createToken({ tokenHash, family, expiresAt })
    RefreshRepo->>Mongo: refresh_tokens.insertOne(...)
    Mongo-->>RefreshRepo: Persisted refresh token document
    TokenSvc-->>Service: { accessToken, refreshToken: rawToken }
    Service-->>Controller: { accessToken, refreshToken }
    Controller->>Controller: res.cookie("refreshToken", rawToken, { httpOnly: true, secure: true })
    Controller-->>Client: HTTP 200 OK { accessToken: "eyJhbGci..." }
```

### Explanation of Diagram 4
Diagram 4 shows the authentication flow. Passwords are confirmed using constant-time comparison. Upon verification, the user receives an ephemeral 15-minute Access Token in the JSON body and a 7-day Refresh Token placed in a tamper-resistant `httpOnly` cookie.

---

## Diagram 5: Authentication Flow (`authGuard`)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Express as "Express Route Pipeline"
    participant Guard as "src/lib/auth/authGuard.ts"
    participant JWT as "jsonwebtoken (jwt.verify)"
    participant Controller as "Protected Controller"
    participant ErrorBoundary as "src/lib/error/errorhandler.ts"

    Client->>Express: GET /api/v1/user/profile (Header: Authorization: Bearer <token>)
    Express->>Guard: authGuard(req, res, next)
    Guard->>Guard: Read req.headers.authorization

    alt Missing or Malformed Authorization Header
        Guard->>ErrorBoundary: next(new AppError("Unauthorized - No Token Provided", 401))
        ErrorBoundary-->>Client: HTTP 401 Unauthorized { status: "fail", message: "..." }
    else Valid Bearer Format
        Guard->>JWT: jwt.verify(token, config.jwt.secret)
        alt Token Expired or Tampered Signature
            JWT-->>Guard: Throws JsonWebTokenError / TokenExpiredError
            Guard->>ErrorBoundary: next(new AppError("Unauthorized - Invalid or Expired Token", 401))
            ErrorBoundary-->>Client: HTTP 401 Unauthorized
        else Token Cryptographically Valid
            JWT-->>Guard: Decoded AuthUserPayload { sub, email, role }
            Guard->>Guard: req.user = decoded (Declaration Merging)
            Guard->>Controller: next() -> controller.getProfile(req, res)
            Controller->>Controller: Read req.user.sub safely
            Controller-->>Client: HTTP 200 OK { userProfile }
        end
    end
```

### Explanation of Diagram 5
Diagram 5 illustrates how `authGuard` serves as a gatekeeper. It checks for the `Bearer ` prefix, cryptographically validates the token against `config.jwt.secret`, handles expiration errors cleanly, and injects the authenticated identity into `req.user` before allowing execution to proceed.

---

## Diagram 6: Error Handling Flow

```mermaid
flowchart TD
    Origin["Exception Origin (Controller / Service / Mongoose / Zod)"] --> Decision{"Is it an AppError?"}

    Decision -- "YES (Operational Error)" --> AppErr["AppError Instance (e.g. 400 Bad Request, 404 Not Found, 409 Conflict)"]
    Decision -- "NO (Unexpected System Crash)" --> SysErr["Native Error / Bug (TypeError, Mongoose Connection Error)"]

    AppErr --> Next["next(err) Invoked"]
    SysErr --> Next

    Next --> ErrorHandler["src/lib/error/errorhandler.ts (4-parameter middleware)"]

    ErrorHandler --> Inspect{"err.isOperational === true?"}

    Inspect -- "YES" --> SendClient["Send Clean Client JSON: status, statusCode, message, correlationId"]
    Inspect -- "NO" --> LogStack["logger.error(err) (Logs full stack trace and correlation ID)"]
    LogStack --> GenericResponse["Send Generic HTTP 500: 'Internal Server Error'"]

    SendClient --> Client["Client Receives JSON Error Response"]
    GenericResponse --> Client
```

### Explanation of Diagram 6
Diagram 6 displays the error boundary architecture. Expected operational errors (represented by `AppError`) are safely transmitted to the client with appropriate 4xx status codes. Unhandled internal errors (5xx) are logged to the console with full stack traces while the client receives a sanitized `"Internal Server Error"` response to prevent sensitive information leakage.

---

## Diagram 7: Complete File Dependency Diagram

```mermaid
graph TD
    server["server.ts"] --> app["app.ts"]
    server --> env["lib/config/env.ts"]
    server --> dbConn["lib/db/connections.ts"]
    server --> initEmail["lib/email/initEmail.ts"]

    app --> routes["routes.ts"]
    app --> errHandler["lib/error/errorhandler.ts"]
    app --> corrId["pkg/correlation/correlationId.ts"]

    routes --> authRoute["app/auth/router/Posts.Users.auth.router.ts"]
    routes --> userRoute["app/user/router/Posts.Users.auth.router.ts"]
    routes --> postRoute["app/posts/Posts.Users.auth.router.ts"]
    routes --> commentRoute["app/comments/router/Posts.Users.auth.router.ts"]

    authRoute --> authCtrl["app/auth/controller/auth.controller.ts"]
    authRoute --> authGuard["lib/auth/authGuard.ts"]

    authCtrl --> authSvc["app/auth/service/auth.service.ts"]
    authCtrl --> tokenSvc["app/auth/service/token.service.ts"]
    authCtrl --> valUtil["lib/validation/validation.ts"]
    authCtrl --> authDto["app/auth/dto/dto.ts"]

    authSvc --> authRepo["app/auth/repository/auth.repository.ts"]
    authSvc --> otpRepo["app/auth/repository/otp.repository.ts"]
    authSvc --> hashUtil["lib/utils/hashPas.ts"]
    authSvc --> otpGen["lib/utils/otp.generator.ts"]
    authSvc --> googleUtil["lib/utils/googleauth.ts"]

    tokenSvc --> refreshRepo["app/auth/repository/refreshToken.repository.ts"]

    postRoute --> postCtrl["app/posts/post.controller.ts"]
    postCtrl --> postSvc["app/posts/post.service.ts"]
    postSvc --> postRepo["app/posts/post.repository.ts"]
    postRepo --> abstractRepo["app/abstract.ts"]
    postRepo --> postModel["lib/models/post.model.ts"]

    userRoute --> userCtrl["app/user/controller/user.controller.ts"]
    userCtrl --> userSvc["app/user/service/user.service.ts"]
    userSvc --> userRepo["app/user/repository/user.repository.ts"]
    userRepo --> abstractRepo
    userRepo --> userModel["lib/models/user.model.ts"]

    authRepo --> userModel
    otpRepo --> otpModel["lib/models/otp.model.ts"]
    refreshRepo --> refreshModel["lib/models/refreshToken.model.ts"]
```

### Explanation of Diagram 7
Diagram 7 maps the structural dependency graph. Arrows illustrate the direction of dependency: higher layers import lower layers, while shared infrastructure (`lib/` and `pkg/`) provides foundations without depending back on application controllers or services.

---

## Diagram 8: Application Shutdown Flow

```mermaid
sequenceDiagram
    autonumber
    actor Admin as "OS / Docker / Admin"
    participant NodeProcess as "Node.js Process"
    participant Server as "src/server.ts"
    participant HTTPServer as "Node http.Server"
    participant DB as "src/lib/db/connections.ts"
    participant Mongo as "MongoDB Server"

    Admin->>NodeProcess: Send SIGTERM or SIGINT (Ctrl+C)
    NodeProcess->>Server: Trigger process.on("SIGTERM") listener
    Server->>HTTPServer: server.close(callback)
    HTTPServer->>HTTPServer: Stop accepting new TCP connections
    HTTPServer->>HTTPServer: Wait for active in-flight HTTP requests to complete
    HTTPServer-->>Server: All connections successfully drained
    Server->>DB: await disconnectDB()
    DB->>Mongo: mongoose.disconnect()
    Mongo-->>DB: Connections closed
    DB-->>Server: Log "MongoDB disconnected"
    Server->>NodeProcess: process.exit(0) (Clean exit code 0)
```

### Explanation of Diagram 8
Diagram 8 documents the graceful shutdown protocol. When a termination signal is received, the server refuses new requests, allows active requests to complete cleanly, disconnects from the database, and terminates with exit code 0, preventing aborted database writes or orphaned sockets.


---

# PHASE 6: DATA FLOW & OBJECT RELATIONSHIPS

---

## 6.1 Express Request & Response Transformation

HTTP communication in Express is modeled as an incoming readable stream (`http.IncomingMessage`) and an outgoing writable stream (`http.ServerResponse`). This application enriches both objects through an ordered pipeline:

```
[TCP Network Stream] 
        |
        v
[express.json()] ------------> Parses raw bytes into JavaScript object at req.body
        |
        v
[correlationId] -------------> Injects req.correlationId (UUID v4) and header X-Correlation-ID
        |
        v
[authGuard] -----------------> Verifies JWT signature and injects req.user (AuthUserPayload)
        |
        v
[validateBody(dto)] ---------> Strips unknown fields, validates types, casts to DTO
        |
        v
[Controller / Service] ------> Generates domain result
        |
        v
[res.status().json()] -------> Serializes result to JSON and sends HTTP response headers & body
```

---

## 6.2 DTO Validation with Zod

Validation bridges untrusted client inputs with strongly typed business services:
1. **Schema Definition (`src/app/auth/dto/dto.ts`):**
   ```typescript
   export const loginDto = z.object({
       email: z.string().email(),
       password: z.string().min(6),
   });
   export type LoginDto = z.infer<typeof loginDto>;
   ```
2. **Runtime Execution (`src/lib/validation/validation.ts`):**
   ```typescript
   export function validateBody<T>(dto: ZodType<T>, body: unknown): T {
       const result = dto.safeParse(body);
       if (!result.success) {
           const errMessage = result.error.issues.map(
               (issue) => `${String(issue.path?.[0] ?? "")} : ${issue.message}`
           );
           throw new AppError(errMessage.join(", "), 400);
       }
       return result.data;
   }
   ```
3. **Outcome:** If validation succeeds, `result.data` is guaranteed to match `LoginDto` at runtime AND compile time. If validation fails, an `AppError` with status 400 is thrown immediately before hitting services or databases.

---

## 6.3 Interface Contracts vs. Hydrated Mongoose Documents

A crucial architectural distinction in this application is the difference between:
1. **Raw Domain Interfaces (`IUser`, `IPost`):**
   - Pure TypeScript definitions located in `src/lib/interface/`.
   - Represent plain JavaScript data objects without any database or library coupling.
2. **Hydrated Mongoose Documents (`userDocument`, `OtpDocument`):**
   - Combine the raw interface with Mongoose's `Document` interface:
     ```typescript
     export type userDocument = HydratedDocument<IUser>;
     ```
   - Provide active document methods such as `.save()`, `.populate()`, and `.isModified()`.
3. **Data Decoupling:** Repositories accept `Partial<IUser>` and return `userDocument`. Services consume the entity, strip sensitive fields, and pass plain objects to controllers, ensuring Mongoose internals do not leak into the presentation layer.

---

## 6.4 Repository Pattern & Model Decoupling

The application decouples database queries using a two-tier repository architecture:
1. **Generic Repository (`src/app/abstract.ts`):**
   - Encapsulates common Mongoose operations: `findOne`, `findById`, `create`, `update`, `delete`.
   - Parameterized with generic type `T`: `AbstractRepository<T>`.
2. **Concrete Repositories (`PostRepository`, `UserRepository`, `AuthRepository`):**
   - Extend `AbstractRepository<T>` for standard CRUD operations while implementing domain-specific queries:
     ```typescript
     export class PostRepository extends AbstractRepository<IPost> {
         constructor() {
             super(Post);
         }
     }
     ```
   - If MongoDB is ever swapped for PostgreSQL (via Prisma or TypeORM), only repository implementations change; controllers and services remain completely untouched.

---

## 6.5 Service Layer Orchestration & Dependency Injection

The Service Layer contains the core business logic of the application. It orchestrates multiple repositories and utilities while utilizing **Constructor Dependency Injection**:

```typescript
export class AuthServices {
    constructor(
        private authRepository: AuthRepository = new AuthRepository(),
        private otpRepository: OtpRepository = new OtpRepository(),
        private tokenService: TokenService = new TokenService(),
        private mailProvider: MailProvider = initEmail()
    ) {}
}
```
### Why This Matters:
- **Production Mode:** Default instances are automatically created, requiring zero configuration when calling `new AuthServices()`.
- **Testing Mode:** Unit tests can pass mock repositories and an in-memory mailer directly into the constructor:
  ```typescript
  const mockRepo = { findUserByEmail: jest.fn() };
  const service = new AuthServices(mockRepo as any);
  ```

---

## 6.6 JWT Claims Propagation & Declaration Merging

To allow Express controllers to access authenticated user data without type assertions, the application uses **TypeScript Declaration Merging** in `src/lib/interface/requestInterface.ts`:

```typescript
declare module "express-serve-static-core" {
    interface Request {
        user?: AuthUserPayload;
        correlationId?: string;
    }
}
```
When `authGuard` runs:
```typescript
const decoded = jwt.verify(token, config.jwt.secret) as AuthUserPayload;
req.user = decoded; // Types match perfectly!
```
When any downstream controller runs:
```typescript
const userId = req.user?.sub; // Autocompletes as string | undefined!
```

---

## 6.7 Error Propagation & Stack Preservation

Error propagation follows a unified pipeline across the entire application:

```
[Service throws AppError("Invalid credentials", 401)]
                      |
                      v
[Controller try/catch intercepts error]
                      |
                      v
[Controller calls next(error)]
                      |
                      v
[Express skips all regular routes and jumps to 4-parameter middleware]
                      |
                      v
[src/lib/error/errorhandler.ts extracts statusCode and formats JSON response]
```
- `AppError` invokes `Error.captureStackTrace(this, this.constructor)`, ensuring the reported line numbers point to the exact file and line where the business rule failed, rather than the error class constructor.

---

## 6.8 Cache-Aside Invalidation Mechanics

The cache implementation in `src/lib/cache/withCache.ts` adheres to the industry-standard **Cache-Aside Pattern**:
1. **Read Request:** Check cache first. On hit, return immediately. On miss, read from database, populate cache with TTL, and return.
2. **Write Request (Update/Delete):** When a post or profile is modified, the application executes `cacheProvider.del(key)` to evict stale data, ensuring the subsequent read fetches the latest database state.
3. **Resilience Fallback:** If Redis is down or unreachable, `withCache` catches the error, logs a diagnostic warning, and transparently executes the database query directly, ensuring 100% uptime for users.

---

# PHASE 7: SOLID & ARCHITECTURAL REVIEW

---

## 7.1 Evaluation of SOLID Principles

### 1. Single Responsibility Principle (SRP)
- **Score:** **Strong Adherence (9/10)**
- **Evidence:**
  - `AuthController` handles ONLY HTTP parsing and JSON formatting.
  - `AuthServices` handles ONLY business logic and domain rules.
  - `AuthRepository` handles ONLY MongoDB database queries.
  - `hashPas.ts` handles ONLY password cryptography.
  - `token.service.ts` handles ONLY JWT creation and Refresh Token Rotation.
- **Finding:** Responsibilities are cleanly separated across distinct classes and files.

### 2. Open/Closed Principle (OCP)
- **Score:** **Strong Adherence (8.5/10)**
- **Evidence:**
  - `AbstractRepository<T>` is open for extension (e.g. `PostRepository extends AbstractRepository<IPost>`), but closed for modification.
  - Email infrastructure is closed for modification: `initEmail()` can support a new provider (e.g. SendGrid or Amazon SES) simply by writing a new class implementing `MailProvider`, without modifying existing email-sending business logic.

### 3. Liskov Substitution Principle (LSP)
- **Score:** **Strong Adherence (9/10)**
- **Evidence:**
  - `NodeMailerProvider` and `MailJetProvider` both implement `MailProvider`. Anywhere a `MailProvider` is expected, either can be substituted without altering application correctness.
  - `RedisCacheProvider` fully satisfies `ICacheProvider`.

### 4. Interface Segregation Principle (ISP)
- **Score:** **Strong Adherence (8.5/10)**
- **Evidence:**
  - Interfaces are small, focused, and client-specific:
    - `MailProvider` has a single method: `sendEmail()`.
    - `ICacheProvider` has three methods: `get()`, `set()`, `del()`.
  - Clients are never forced to depend on methods they do not use.

### 5. Dependency Inversion Principle (DIP)
- **Score:** **Excellent Adherence (9.5/10)**
- **Evidence:**
  - High-level business services do NOT depend on low-level infrastructure modules.
  - `AuthServices` depends on the abstraction `MailProvider`, not directly on `nodemailer` or `node-mailjet`.
  - Cache wrappers depend on `ICacheProvider`, not directly on `ioredis`.

---

## 7.2 Architectural Strengths & Critical Opportunities

### Architectural Strengths
1. **Refresh Token Rotation (RTR) with Breach Detection:**
   - Hashing refresh tokens with SHA-256 before database storage is an elite security practice.
   - Immediate revocation of the entire token family upon reuse detection stops replay attacks cold.
2. **Zero-Overhead Memory Optimization with MongoDB TTL:**
   - Using native TTL indexes for OTP codes and expired refresh tokens eliminates the operational burden of manual cleanup cron jobs.
3. **Magic Number Upload Verification:**
   - Inspecting binary buffer signatures rather than trusting user-supplied MIME headers closes critical remote code execution (RCE) vectors.
4. **Resilient Startup & Teardown:**
   - Catching OS process signals (`SIGTERM`, `SIGINT`) guarantees database connection pools drain gracefully without transaction corruption.

### Critical Opportunities & Recommended Improvements
1. **Database URL Protocol in `.env`:**
   - In `.env`, `DB_URL` is set to `https://127.0.0.1:8080/FaceBook`. Mongoose expects `mongodb://` or `mongodb+srv://`. While `src/lib/config/env.ts` provides a fallback to `mongodb://127.0.0.1:27017/facebook`, updating `.env` avoids developer confusion.
2. **Explicit Rate Limiting Middleware:**
   - Adding IP-based rate limiting (e.g. `express-rate-limit` using the Redis provider) on `/api/v1/auth/login` and `/register` will protect against automated brute-force attacks.
3. **CORS & Helmet Security Headers:**
   - Adding `cors()` and `helmet()` in `src/app.ts` will provide robust browser security headers (CSP, HSTS, X-Frame-Options) for production deployments.

---

# PHASE 8: FINAL DEVELOPER LEARNING ROADMAP

---

## 8.1 Study Sequence: From Novice to Architect

Follow this curated 5-stage learning progression to master the codebase:

```
[STAGE 1: Foundations]
   |---> src/lib/enum/enum.ts
   |---> src/lib/interface/UserInterface.ts
   |---> src/lib/interface/PostsInterface.ts
   |---> src/lib/config/env.ts
   |
[STAGE 2: Database & Models]
   |---> src/lib/db/connections.ts
   |---> src/lib/models/user.model.ts
   |---> src/lib/models/otp.model.ts
   |---> src/lib/models/refreshToken.model.ts
   |---> src/app/abstract.ts (Generic Repository)
   |
[STAGE 3: Utilities, Security & Infrastructure]
   |---> src/lib/error/AppError.ts
   |---> src/lib/error/errorhandler.ts
   |---> src/lib/utils/hashPas.ts (Bcrypt)
   |---> src/lib/utils/otp.generator.ts
   |---> src/pkg/correlation/correlationId.ts
   |---> src/pkg/logger/logger.ts
   |---> src/pkg/cache/cacheInterface.ts -> redis.ts
   |---> src/pkg/email/mailInterface.ts -> nodeMailer.ts -> mailjet.ts
   |
[STAGE 4: Business Logic & Orchestration]
   |---> src/app/auth/dto/dto.ts & src/lib/validation/validation.ts
   |---> src/app/auth/repository/auth.repository.ts
   |---> src/app/auth/repository/otp.repository.ts
   |---> src/app/auth/repository/refreshToken.repository.ts
   |---> src/app/auth/service/token.service.ts (RTR Mechanics)
   |---> src/app/auth/service/auth.service.ts
   |
[STAGE 5: HTTP Pipeline & Presentation]
   |---> src/lib/interface/requestInterface.ts (Declaration Merging)
   |---> src/lib/auth/authGuard.ts
   |---> src/app/auth/controller/auth.controller.ts
   |---> src/app/auth/router/Posts.Users.auth.router.ts
   |---> src/routes.ts
   |---> src/app.ts (Pipeline Factory)
   |---> src/server.ts (Process Entry Point)
```

---

## 8.2 Foundational TypeScript Concepts to Master

1. **Generics (`<T>`):**
   - Studied in: `src/app/abstract.ts`, `src/lib/validation/validation.ts`, `src/lib/cache/withCache.ts`.
   - Allows writing flexible, reusable code that maintains strict type safety across different models.
2. **Declaration Merging:**
   - Studied in: `src/lib/interface/requestInterface.ts`, `src/lib/types/jwt.ts`.
   - Extends existing third-party interfaces (Express `Request`, `jsonwebtoken`) with application properties.
3. **Type Narrowing & Discriminated Unions:**
   - Studied in: `src/lib/error/errorhandler.ts`, `src/lib/models/user.model.ts`.
   - Safely differentiates between `AppError` and generic `Error` instances at runtime.
4. **Strict Optional & Index Typing (`tsconfig.json`):**
   - Understanding `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true`.

---

## 8.3 Node.js & Express Internal Mechanics

1. **Express Middleware Pipeline:**
   - Middlewares execute sequentially in the order registered via `app.use()`.
   - The 4-parameter signature `(err, req, res, next)` tells Express to bypass normal routes and invoke the error handler.
2. **Process Signals & Event Loop:**
   - Trapping `SIGINT` and `SIGTERM` prevents truncated database writes during server shutdowns.
3. **Buffer & Binary Stream Inspection:**
   - Studied in `src/pkg/fileValidation/fileValidation.ts`.
   - Reading binary signatures ("Magic Numbers") directly from file buffers.

---

## 8.4 Distributed Systems & Production Readiness

1. **Refresh Token Rotation (RTR):**
   - Cryptographic hashing of session tokens combined with family tracking to detect and neutralize session hijacking.
2. **Distributed Tracing with Correlation IDs:**
   - Injecting UUID v4 trace tokens into incoming request contexts and outgoing HTTP headers.
3. **Cache-Aside Architecture:**
   - Minimizing database query latency and resource exhaustion using Redis in-memory storage with automated TTL expiration.
4. **Graceful Degradation:**
   - If Redis or Email services experience outages, the application logs warnings and transparently falls back to database operations without crashing.

---

# CONCLUSION

This document represents the definitive, file-by-file architectural specification and execution guide for the **Social Media App**. Every file, class, interface, and execution path has been analyzed directly from the source code. You can now open any TypeScript file in your IDE with complete clarity on where it sits in the architecture, why it was created, and how it communicates with the rest of the system.
