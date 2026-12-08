# Chapter 4: HTTP Request-Response Lifecycle

This chapter traces a real-world HTTP request from the instant bytes arrive at the network card until the client receives a structured JSON response.

We will follow the **User Registration** flow:
```http
POST /api/auth/register HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "userName": "johndoe",
  "email": "john@example.com",
  "password": "SuperSecretPassword123"
}
```

---

## 1. Request Lifecycle Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Client as HTTP Client (Postman / Browser)
    participant Kernel as Node.js HTTP Parser (server.ts)
    participant Express as Express Pipeline (app.ts)
    participant Router as Router Registry (routes.ts -> Posts.Users.auth.router.ts)
    participant Controller as AuthController (auth.controller.ts)
    participant Service as AuthServices (auth.service.ts)
    participant Bcrypt as Bcrypt Utility (hashPas.ts)
    participant UserRepo as UserRepository (user.repository.ts)
    participant Mongoose as Mongoose User Model (user.model.ts)
    participant MongoDB as MongoDB Database Engine
    participant Redis as Redis Cache (redis.ts)
    participant Mailer as MailJet / Email Provider (mailjet.ts)
    participant ErrorHandler as Error Middleware (errorhandler.ts)

    Client->>Kernel: TCP Packet with HTTP POST /api/auth/register
    Kernel->>Express: Emits 'request' event with raw readable stream
    
    rect rgb(240, 248, 255)
        Note over Express: Middleware Processing
        Express->>Express: `express.json()` buffers stream into `req.body`
    end

    rect rgb(245, 255, 250)
        Note over Express,Router: Route Matching
        Express->>Router: Matches `/api` in `src/app.ts`
        Router->>Router: Matches `/auth` in `src/routes.ts`
        Router->>Controller: Matches `POST /register` in `src/app/auth/router/Posts.Users.auth.router.ts`
    end

    rect rgb(255, 250, 245)
        Note over Controller,Service: Controller Delegation
        Controller->>Service: Calls `this.authService.register(req.body)`
    end

    rect rgb(255, 245, 255)
        Note over Service,MongoDB: Business Logic & Persistence
        Service->>Bcrypt: `hashPassword(userData.password)`
        Bcrypt-->>Service: Returns hashed string (`$2b$10$...`)
        Service->>UserRepo: `this.userRepository.createUser({...})`
        UserRepo->>Mongoose: `User.create({...})`
        Mongoose->>MongoDB: `INSERT INTO users`
        MongoDB-->>Mongoose: Acknowledged + inserted doc
        Mongoose-->>UserRepo: Hydrated Document
        UserRepo-->>Service: Return created user
    end

    rect rgb(255, 255, 240)
        Note over Service,Mailer: OTP Generation & Notification
        Service->>Service: Generates 6-digit OTP code (`generateOtpEmail()`)
        Service->>Redis: `cacheProvider.set("OTP:john@example.com", code, 300)`
        Service->>Mailer: `this.mailProvider.sendEmail(email, "Verification Code", ...)`
        Service->>Service: Sanitizes user with `toPublicUser(user)`
        Service-->>Controller: Returns `{ id, email, name }`
    end

    alt Success Case
        Controller->>Client: `res.status(201).json({ message: "Successfully created user", user })`
    else Error Case (e.g. Email Exists / Validation Error)
        Service-->>Controller: Throws `AppError("Email already exists", 409)`
        Controller->>ErrorHandler: `next(error)` in `catch` block
        ErrorHandler->>Client: `res.status(409).json({ status: "error", statusCode: 409, message: ... })`
    end
```

---

## 2. Detailed Step-by-Step Walkthrough

### Step 1: The Client Sends the Request
The client (such as a frontend React application, mobile app, or Postman) initiates a TCP connection to `127.0.0.1:3000` and transmits raw HTTP text:
```http
POST /api/auth/register HTTP/1.1
Host: localhost:3000
Content-Type: application/json
Content-Length: 85

{"userName":"johndoe","email":"john@example.com","password":"SuperSecretPassword123"}
```

---

### Step 2: Node.js HTTP Kernel Layer (`src/server.ts`)
The Node.js runtime receives network packets on port 3000. 
The internal `http.Server` parses the raw HTTP headers and emits a `'request'` event passing two low-level objects:
- `req`: An instance of `http.IncomingMessage` (a readable stream).
- `res`: An instance of `http.ServerResponse` (a writable stream).

Express wraps these native Node stream objects with additional helper methods (like `.json()`, `.status()`, `.cookie()`).

---

### Step 3: Global Middleware Execution (`src/app.ts`)
Before reaching any route, the request passes through the middleware stack configured in `src/app.ts`:
```typescript
app.use(express.json());
```
- `express.json()` checks the `Content-Type: application/json` header.
- It pauses route execution, buffers the incoming streaming data chunks from the socket, decodes UTF-8 text, and parses it via `JSON.parse`.
- It attaches the resulting JavaScript object to `req.body`:
  ```javascript
  req.body = {
    userName: "johndoe",
    email: "john@example.com",
    password: "SuperSecretPassword123"
  };
  ```

---

### Step 4: Master Route Dispatching (`src/routes.ts`)
In `src/app.ts`, Express evaluates:
```typescript
app.use('/api', router);
```
1. Express strips `/api` from the path and forwards the remaining path (`/auth/register`) to `src/routes.ts`.
2. In `src/routes.ts`:
   ```typescript
   router.use("/Middleware", authRoutes);
   ```
3. Express strips `/auth` and forwards the remaining path (`/register`) to `../src/app/auth/router/auth.router.ts`.

---

### Step 5: Route Matching (`../src/app/auth/router/auth.router.ts`)
In `../src/app/auth/router/auth.router.ts`, Express evaluates:
```typescript
router.post("/register", authController.register);
```
- Express checks the HTTP verb (`POST`) and the path (`/register`).
- Because both match, Express hands control to `authController.register`.

---

### Step 6: Controller Processing (`src/app/auth/controller/auth.controller.ts`)
The `register` method on `AuthController` executes:
```typescript
register: RequestHandler = async (req, res, next) => {
    try {
        const user = await this.authService.register(req.body);
        res.status(201).json({
            message: "Successfully created user",
            user,
        });
    } catch (error) {
        next(error);
    }
};
```
1. The controller wraps the invocation in a `try...catch` block.
2. It forwards `req.body` directly to `this.authService.register(...)`.
3. The controller does **not** perform password hashing, database queries, or email sending. It only orchestrates HTTP input/output.

---

### Step 7: Service Business Logic (`src/app/auth/service/auth.service.ts`)
`AuthServices.register(userData)` coordinates the workflow:

#### A. Cryptographic Password Hashing
```typescript
const hashedPassword = await hashPassword(userData.password);
```
Calls `hashPassword` in `src/lib/utils/hashPas.ts`. Under the hood, `bcrypt.hash(password, 10)` generates a random cryptographic salt and performs 10 rounds of key-stretching, producing a secure 60-character hash (e.g. `$2b$10$wT5gQ8...`). The plain password is discarded from memory.

#### B. Database Persistence via Repository
```typescript
const user = await this.userRepository.createUser({
    ...userData,
    userName: userData.userName || userData.name || userData.email.split("@")[0] || "user",
    password: hashedPassword,
    provider: Provider.LOCAL,
});
```
1. Calls `UserRepository.createUser(...)` in `src/app/user/repository/user.repository.ts`.
2. `UserRepository` inherits from `AbstractRepository<IUser>` in `src/app/abstract.ts`:
   ```typescript
   async createUser(user: Partial<T> | T) {
       return this.model.create(user as any);
   }
   ```
3. Mongoose validates the document against `schema` in `src/lib/models/user.model.ts`.
4. Mongoose issues a MongoDB wire command: `db.users.insertOne(...)`.
5. If an email collision occurs, MongoDB returns error code `11000`. The service catches it and throws `new AppError("Email already exists", 409)`.

#### C. Verification Code Generation & Caching
```typescript
const code = await this.createAndStoreOtp(user.email);
```
1. Calls `generateOtpEmail()` in `src/lib/utils/otp.generator.ts`, producing a 6-digit numeric string (e.g. `"849201"`).
2. Deletes any old OTP for this email in MongoDB via `this.otpRepo.deleteOtp(email)`.
3. Deletes any cached OTP in Redis via `this.cache.del("OTP:" + email)`.
4. Persists the new OTP in MongoDB `Otp` collection with a 5-minute expiration timestamp.
5. Caches the code in Redis (`SET OTP:john@example.com 849201 EX 300`).

#### D. Email Delivery
```typescript
await this.mailProvider.sendEmail(
    user.email,
    "Verification Code",
    `<h1>Your verification code is ${code}</h1>`
);
```
Calls `MailJetProvider.sendEmail()` in `../src/pkg/Notifications`, which sends the email via Mailjet's REST API.

#### E. Data Sanitization
```typescript
return this.toPublicUser(user);
```
Extracts only safe fields: `{ id, email, name }`. The password hash is stripped so it is never exposed in the API response.

---

### Step 8: Controller Response Serialization
Control returns to `AuthController.register`:
```typescript
res.status(201).json({
    message: "Successfully created user",
    user,
});
```
1. `res.status(201)` sets the HTTP response status to `201 Created`.
2. `res.json(...)` sets the header `Content-Type: application/json; charset=utf-8`, serializes the JavaScript object into JSON text, and flushes the data across the TCP socket to the client.

---

### Step 9: Error Handling Path (If Any Step Fails)
If any step throws an error (e.g. invalid input, duplicate email, database connection loss):
1. The `catch (error)` block in `AuthController` catches the error.
2. It calls `next(error)`, passing the error down Express's middleware chain.
3. Express skips all regular routes and jumps straight into the **Global Error Handler** (`src/lib/error/errorhandler.ts`).
4. The error handler checks `err.isOperational`:
   - If operational (`AppError`), it returns the explicit `statusCode` (e.g., `409` or `400`) and the clean error message.
   - If unexpected (programmer bug, crash), it logs the stack trace internally and safely responds with `500 Internal Server Error`, hiding sensitive server internals from the outside world.

