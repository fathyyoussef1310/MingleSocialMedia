# Chapter 0: Project Overview & Technology Stack

## 1. Project Vision & Purpose

The **Social Media App** backend is designed as a scalable, production-oriented RESTful API mimicking the core interaction patterns of social networks (such as Facebook or Instagram). 

The platform is structured to handle:
1. **User Identity & Security**: Robust authentication, account verification via email One-Time Passwords (OTP), two-step verification (2FA), password recovery, Google OAuth2 integration, and session management using rotated refresh tokens.
2. **Social Content**: User posts, comment threads (including nested replies), and content interaction metrics (likes, reactions, comments count).
3. **High Performance & Resilience**: Multi-layered caching with Redis, brute-force login protection, decoupled mail providers, and clean layered architecture following SOLID design principles.

---

## 2. Technology Stack Breakdown

The project uses a modern Node.js and TypeScript technology stack:

| Component | Technology | Version | Purpose in Project |
| :--- | :--- | :--- | :--- |
| **Runtime** | Node.js | `>= 20.x` | Executes JavaScript/TypeScript code via V8 engine. |
| **Language** | TypeScript | `^7.0.2` | Provides static typing, type safety, autocomplete, and interfaces. |
| **Dev Execution** | `tsx` | `^4.23.15` | Fast TypeScript execution and file watching (`tsx watch src/server.ts`). |
| **HTTP Framework** | Express.js | `^5.3.0` | HTTP routing, middleware pipeline, request parsing, and response serialization. |
| **Database** | MongoDB | `^7.9.0` engine | Document-oriented NoSQL database for persistence. |
| **ODM** | Mongoose | `^9.12.1` | Object Data Modeling (ODM), schema enforcement, queries, and validation. |
| **Cache & In-Memory**| Redis / `ioredis` | `^6.0.0` | In-memory key-value storage for OTPs, rate-limiting counters, and HTTP caching. |
| **Security / Hashing**| `bcrypt` | `^6.0.0` | One-way salted cryptographic hashing for passwords. |
| **Tokens / Auth** | `jsonwebtoken` | `^9.0.3` | Generates and verifies HMAC-signed JSON Web Tokens (Access & Refresh tokens). |
| **OAuth2** | `google-auth-library` | `^11.3.4` | Verifies Google ID tokens for OAuth2 login. |
| **Schema Validation**| `zod` | `^4.6.7` | Declarative schema validation for request payloads and environment variables. |
| **Email Delivery** | `node-mailjet` & `nodemailer`| `^6.0.11` / `^10.6.0` | Dual-provider email infrastructure (Mailjet REST API and SMTP Gmail fallback). |
| **Environment** | `dotenv` | `^18.0.10` | Loads environment variables from `.env` into `process.env`. |

---

## 3. Project Status & Roadmap

The codebase follows an incremental, phased development roadmap (specified in `Docs/requirments.md`):

```mermaid
timeline
    title Project Roadmap & Development Phases
    Phase 1 (Active) : Authentication Module (Complete)
                    : User Model & Repository (Complete)
                    : Post Model & Repository (Base Complete)
                    : Comments Module (Scaffolded)
                    : Reactions & Likes (Planned)
    Phase 2 (Planned): Friend Requests & Follows
                    : Block User Functionality
                    : Realtime Chat & WebSockets
                    : Post Sharing
    Phase 3 (Planned): Push Notifications
                    : Firebase Integration
                    : GraphQL API Layer
```

### Current Status Matrix

| Module | Sub-components | Implementation State | Description |
| :--- | :--- | :--- | :--- |
| **Authentication** | Registration, Login, OTP, 2FA, Tokens | **Fully Implemented** | Full end-to-end authentication, JWT issuance, password hashing, and Redis OTP storage. |
| **User Module** | Repository, Model, Interface | **Core Implemented** | Database models, schemas, and queries ready; controller/routes scaffolded for profile APIs. |
| **Posts Module** | Model, Repository, Controller | **Partially Implemented** | Post Mongoose model and Generic Repository implemented; controller and routes ready for CRUD logic. |
| **Comments Module** | Model, Repository, Controller | **Scaffolded** | Folder structure and empty file stubs prepared for threaded comments implementation. |
| **Caching Layer** | Redis Provider, `withCache` | **Fully Implemented** | Complete Redis client with brute-force tracking and HTTP response caching interceptor. |
| **Email Layer** | Mailjet, Nodemailer | **Fully Implemented** | Polymorphic email delivery via unified `MailProvider` interface. |
| **Error Handling** | `AppError`, `globalErrorHandler` | **Fully Implemented** | Centralized operational error management and Express error middleware. |

---

## 4. Key Architectural Highlights

1. **Layered Separation of Concerns**: Controllers deal only with HTTP; Services handle business rules; Repositories manage database interactions; Models define database schemas; Utilities and Providers handle infrastructure.
2. **Dependency Inversion**: High-level modules do not depend directly on concrete implementations. Services accept repository and provider interfaces (with sensible production defaults), making unit testing and mocking trivial.
3. **Secure by Default**:
   - Passwords are never stored in plain text (bcrypt salt rounds = 10).
   - Rate limiting tracks failed login attempts and bans offending accounts temporarily (5 attempts, 15-minute ban).
   - OTP codes expire automatically in 5 minutes and are consumed on first use.
   - Refresh tokens are hashed in the database and tracked in "families" to detect and block token reuse.

