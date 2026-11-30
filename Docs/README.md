# Social Media App: Backend Architecture & Engineering Documentation

Welcome to the comprehensive architecture, design, and implementation documentation for the **Social Media App** backend.

This documentation suite serves as an exhaustive guide to the entire codebase. Whether you are a beginner looking to understand how modern Node.js and TypeScript backends operate, or an experienced engineer examining architectural decisions, this guide walks you through every design pattern, file, line of critical logic, and runtime behavior.

---

## 🗺️ Documentation Index & Reading Order

The documentation is divided into structured, self-contained chapters. We recommend reading them in the following order:

| File | Title | Description | Target Audience |
| :--- | :--- | :--- | :--- |
| [**00-project-overview.md**](./00-project-overview.md) | **Project Overview & Tech Stack** | Vision, domain model, technical stack, features, and roadmap. | Everyone |
| [**01-project-structure.md**](./01-project-structure.md) | **Complete File-by-File Breakdown** | Deep-dive into every folder and file, answering 10 key architectural questions per file. | All Developers |
| [**02-architecture.md**](./02-architecture.md) | **Application Architecture & Design Patterns** | Explanation of Layered Architecture, separation of concerns, and system layers. | Architects & Developers |
| [**03-application-startup.md**](./03-application-startup.md) | **Application Startup Lifecycle** | Chronological explanation of what happens when running `npm run dev`. | All Developers |
| [**04-request-lifecycle.md**](./04-request-lifecycle.md) | **HTTP Request-Response Lifecycle** | Step-by-step tracing of incoming HTTP requests through all architectural layers. | All Developers |
| [**05-authentication-flow.md**](./05-authentication-flow.md) | **Authentication & Security Workflows** | Deep dive into registration, login, OTP verification, JWTs, refresh tokens, and Google OAuth. | Security & Backend Engineers |
| [**06-database-and-redis.md**](./06-database-and-redis.md) | **Database, Mongoose & Redis Caching** | MongoDB models, generic repositories, TTL indexes, and Redis cache integration. | Database & Backend Engineers |
| [**07-error-handling.md**](./07-error-handling.md) | **Error Handling & Resilience** | Operational vs. programmer errors, `AppError`, and global error handling middleware. | All Developers |
| [**08-application-shutdown.md**](./08-application-shutdown.md) | **Application Shutdown & Process Management** | Operating system signals (`SIGINT`, `SIGTERM`), graceful termination, and cleanup. | DevOps & Backend Engineers |
| [**09-file-dependencies.md**](./09-file-dependencies.md) | **Dependencies, Coupling & SOLID Principles** | Dependency injection, class relationships, and SOLID principle evaluation. | Senior Developers & Architects |
| [**10-learning-roadmap.md**](./10-learning-roadmap.md) | **Developer Learning Roadmap** | 5-level step-by-step learning path with concepts, code references, and exercises. | Learners & Mentees |
| [**11-glossary.md**](./11-glossary.md) | **Backend & Architectural Glossary** | Comprehensive glossary defining technical terminology used in this project. | Reference for All |

---

## 🎯 Quick Architecture Snapshot

```mermaid
graph TD
    Client["Client (Browser / Mobile App / Postman)"] -->|HTTP / JSON Requests| Server["Express HTTP Server (src/server.ts & src/app.ts)"]
    
    subgraph Routing_and_Control ["Routing & Controller Layer"]
        Server --> Routes["Global Router (src/routes.ts)"]
        Routes --> AuthRoutes["Auth Router (src/app/auth/router/Posts.Users.auth.router.ts)"]
        AuthRoutes --> AuthController["Auth Controller (src/app/auth/controller/auth.controller.ts)"]
    end

    subgraph Business_Logic ["Service Layer"]
        AuthController --> AuthService["Auth Service (src/app/auth/service/auth.service.ts)"]
        AuthService --> TokenService["Token Service (src/app/auth/service/token.service.ts)"]
    end

    subgraph Data_Access ["Repository & Model Layer"]
        AuthService --> UserRepo["User Repository (src/app/user/repository/user.repository.ts)"]
        AuthService --> OtpRepo["OTP Repository (src/app/auth/repository/otp.repository.ts)"]
        AuthService --> RefreshRepo["Refresh Token Repo (src/app/auth/repository/refreshToken.repository.ts)"]
        
        UserRepo --> AbstractRepo["Abstract Repository (src/app/abstract.ts)"]
        UserRepo --> UserModel["User Model (src/lib/models/user.model.ts)"]
        OtpRepo --> OtpModel["OTP Model (src/lib/models/otp.model.ts)"]
        RefreshRepo --> RefreshModel["Refresh Token Model (src/lib/models/refreshToken.model.ts)"]
    end

    subgraph Infrastructure_and_External ["Infrastructure & External Services"]
        AuthService --> RedisCache["Redis Provider (src/pkg/cache/redis.ts)"]
        AuthService --> Mailjet["Mailjet / Nodemailer (src/pkg/email/)"]
        UserModel --> MongoDB[("MongoDB Database")]
        OtpModel --> MongoDB
        RefreshModel --> MongoDB
        RedisCache --> RedisServer[("Redis In-Memory Store")]
    end
```

---

## 🚀 How to Run the Project

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment Variables:**
   Ensure your `.env` file contains the required settings:
   ```env
   DB_URL=mongodb://127.0.0.1:27017/SocialMediaApp
   PORT=3000
   JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars_long
   HOST_REDIS=127.0.0.1
   REDIS_PORT=6379
   ```

3. **Run TypeScript Check / Build:**
   ```bash
   npx tsc --noEmit
   ```

4. **Start Development Server (with hot reloading via tsx):**
   ```bash
   npm run dev
   ```

---

*Proceed to [00-project-overview.md](./00-project-overview.md) to explore the system vision, domain context, and core technology stack.*

