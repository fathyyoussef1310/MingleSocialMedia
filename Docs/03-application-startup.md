# Chapter 3: Application Startup Lifecycle

This chapter explains step-by-step, in exact chronological order, everything that occurs from the moment you execute `npm run dev` in your terminal until the HTTP server is bound to a TCP port and ready to receive requests.

---

## 1. High-Level Startup Flowchart

```mermaid
sequenceDiagram
    autonumber
    actor Developer
    participant Terminal as Terminal / CLI
    participant NPM as npm CLI
    participant TSX as tsx Runner (V8 + esbuild)
    participant Server as src/server.ts
    participant Env as src/lib/config/env.ts
    participant App as src/app.ts
    participant Routes as src/routes.ts
    participant AuthRouter as src/app/auth/router/Posts.Users.auth.router.ts
    participant Mongoose as Mongoose (connections.ts / server.ts)
    participant Redis as RedisClient (redis.ts)

    Developer->>Terminal: Execute `npm run dev`
    Terminal->>NPM: Reads `scripts.dev` from package.json
    NPM->>TSX: Launches `tsx watch src/server.ts`
    TSX->>Server: Compiles TS on the fly & starts execution
    
    rect rgb(240, 248, 255)
        Note over Server,Env: Static Module Import & Evaluation Phase
        Server->>Env: Imports `config` (triggers `dotenv/config`)
        Env->>Env: Loads .env into process.env & builds config object
        Server->>Mongoose: Imports Mongoose driver
        Server->>App: Imports `createApp()`
        App->>Routes: Imports global router
        Routes->>AuthRouter: Evaluates Auth controller & services
        AuthRouter->>Redis: Instantiates RedisCacheProvider (connects to Redis)
    end

    rect rgb(245, 255, 250)
        Note over Server,App: Application Factory Execution
        Server->>App: Executes `createApp()`
        App->>App: `express()` instantiated
        App->>App: Registers `express.json()` middleware
        App->>App: Mounts `/api` on router
    end

    rect rgb(255, 250, 245)
        Note over Server,Mongoose: Server Binding & Listen
        Server->>Server: `http.createServer(app)`
        Server->>Server: Registers SIGINT / SIGTERM listeners
        Server->>Server: `server.listen(config.port)`
        Server-->>Developer: Prints "server working on port 3000"
    end
```

---

## 2. Step-by-Step Chronological Breakdown

### Step 1: Terminal Command Execution (`npm run dev`)
When you type `npm run dev` in the terminal:
1. The `npm` CLI parses `package.json` in the current working directory.
2. It looks under the `"scripts"` object for `"dev"`.
3. It resolves the command:
   ```json
   "dev": "tsx watch src/server.ts"
   ```
4. `npm` searches the local `./node_modules/.bin` directory for the `tsx` executable.

---

### Step 2: The Role of `tsx` (TypeScript Execute & Watch)
- Node.js natively cannot execute raw `.ts` files containing TypeScript syntax (types, interfaces, decorators) without stripping types.
- `tsx` is an ultra-fast Node.js runner powered by `esbuild`.
- It performs **Just-In-Time (JIT) in-memory transpilation**, stripping TypeScript types and converting modern ECMAScript into runnable JavaScript on the fly.
- The `watch` flag tells `tsx` to monitor the file system for changes in `./src/`. Any saved modification triggers an automatic rapid hot restart.

---

### Step 3: First File Executed (`src/server.ts`)
Node starts executing `src/server.ts`. 

In JavaScript/TypeScript, before the first line of executable code in a file runs, the JavaScript engine executes the **Module Evaluation Phase**: it traverses all `import` statements recursively and evaluates imported modules.

```typescript
// src/server.ts - Import evaluation order
import { createApp } from "./app";
import * as http from "node:http";
import mongoose from "mongoose";
import { config } from "./lib/config/env";
```

---

### Step 4: Loading Environment Variables (`src/lib/config/env.ts`)
1. During import evaluation, `src/lib/config/env.ts` is executed.
2. Line 1 runs:
   ```typescript
   import "dotenv/config";
   ```
   `dotenv` synchronously locates the `.env` file in the project root, parses its key-value pairs (`PORT=3000`, `DB_URL=...`), and injects them into the global Node process object (`process.env`).
3. The `config` object is constructed, casting strings to numbers, setting defaults (e.g. `PORT = 3000`, `JWT_EXPIRES_IN = "15m"`), and safely extracting email/Redis settings.

---

### Step 5: Redis & Database Singletons Evaluation
As `src/app.ts` -> `src/routes.ts` -> `../src/app/auth/router/auth.router.ts` are evaluated:
1. `auth.controller.ts` imports `auth.service.ts`.
2. `auth.service.ts` imports `cacheProvider` from `src/lib/cache/init.ts`.
3. `init.ts` constructs the `RedisCacheProvider`:
   ```typescript
   export const cacheProvider = new RedisCacheProvider({
       host: config.redis.host,
       port: config.redis.port,
       ...
   });
   ```
4. In `src/pkg/cache/redis.ts`, `new Redis(...)` initiates a background network handshake with the Redis server on port 6379. If Redis is offline or inaccessible, the `.catch(...)` block logs the warning without crashing the Node process.

---

### Step 6: Express Application Creation (`createApp()`)
Now `src/server.ts` executes line 6:
```typescript
const app = createApp();
```
Inside `src/app.ts`:
```typescript
export function createApp() {
    const app = express();
    app.use(express.json());
    app.use('/api', router);
    return app;
}
```
1. `express()` initializes the core Express application instance.
2. `app.use(express.json())` registers the standard JSON body-parsing middleware. Every incoming request with a `Content-Type: application/json` header will have its raw stream automatically buffered and parsed into `req.body`.
3. `app.use('/api', router)` mounts the master router tree so that every path defined in `routes.ts` is prefixed with `/api`.

---

### Step 7: Route & Endpoint Initialization
The master `router` (`src/routes.ts`) mounts:
```typescript
router.use("/Middleware", authRoutes);
```
Inside `../src/app/auth/router/auth.router.ts`, Express attaches endpoint routes to the `authController` methods:
- `POST /api/auth/register` -> `authController.register`
- `POST /api/auth/login` -> `authController.login`
- `POST /api/auth/verify-account` -> `authController.verifyAccount`
- ...etc.

Each route handler is stored inside Express's internal routing stack (`app._router.stack`).

---

### Step 8: Database Connection Initiation
In `src/lib/db/connections.ts`:
```typescript
mongoose.connect(config.db.url);
```
Mongoose opens an asynchronous connection pool to MongoDB at `config.db.url`. 
Mongoose buffers database commands internally: if a request arrives while the connection is still handshaking, Mongoose queues the query until the connection is established.

---

### Step 9: HTTP Server Creation & Listening
Back in `src/server.ts`:
```typescript
const server = http.createServer(app);

server.listen(config.port, () => {
    console.log(`server working on port ${config.port}`);
});
```
1. `http.createServer(app)` wraps the Express application in Node's native HTTP server engine.
2. `server.listen(config.port)` asks the Operating System kernel to open a TCP listening socket on port 3000 (or the configured `PORT`).
3. The callback executes, printing `server working on port 3000` to the console.
4. Process termination listeners are attached:
   ```typescript
   process.on("SIGINT", shutDown);
   process.on("SIGTERM", shutDown);
   ```

**The server is now fully active, listening for incoming network traffic!**

