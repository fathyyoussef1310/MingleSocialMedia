# Chapter 7: Error Handling & Resilience

Robust backend systems must anticipate failures. This chapter explains the error handling strategy implemented in the project, distinguishing between predictable user errors and unexpected software crashes.

---

## 1. Operational Errors vs. Programmer Errors

The application explicitly categorizes errors into two distinct types:

```mermaid
graph TD
    Error["All Application Errors"] --> Operational["Operational Errors (AppError)"]
    Error --> Programmer["Programmer Errors (Bugs / Crashes)"]

    Operational --> OpExamples["- Invalid password (401)<br/>- Duplicate email (409)<br/>- Expired OTP (400)<br/>- Account banned (429)<br/>- Missing token (401)"]
    Programmer --> ProgExamples["- Syntax error<br/>- Null pointer / undefined access<br/>- Database network disconnect<br/>- Unhandled promise rejection"]

    Operational --> OpHandling["Expected, safe to expose message to client, appropriate HTTP status code."]
    Programmer --> ProgHandling["Unexpected bug, hide details from client, return 500, log stack trace internally."]
```

1. **Operational Errors**: Predictable, understandable errors that occur during standard application operation (e.g., an invalid password, a duplicate email, an expired OTP). These are represented by the `AppError` class and carry a specific HTTP status code.
2. **Programmer Errors**: Unintended bugs, syntax failures, or unexpected runtime exceptions (e.g., passing `undefined` into a function that expects an object, database process crashes). These must **never** leak internal stack traces or database connection strings to the client.

---

## 2. The Custom Error Class (`src/lib/error/AppError.ts`)

```typescript
export class AppError extends Error {
    public isOperational?: boolean;
    constructor(message: string, public statusCode: number) {
        super(message);
        this.name = "AppError";
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
```

### Anatomy of `AppError`:
- **`super(message)`**: Passes the human-readable error message to the native V8 `Error` base class.
- **`statusCode`**: The corresponding HTTP response code (e.g. `400`, `401`, `403`, `404`, `409`, `429`).
- **`isOperational = true`**: A Boolean flag that allows the global error handler to immediately recognize that this error was deliberately thrown by our business logic, not caused by an unexpected crash.
- **`Error.captureStackTrace(this, this.constructor)`**: Captures the exact call stack, excluding the `AppError` constructor itself, ensuring clean debug logs.

---

## 3. Global Error Handling Middleware (`src/lib/error/errorhandler.ts`)

In Express, an error-handling middleware is identified by its **4-argument signature**: `(err, req, res, next)`.

```typescript
export function globalErrorHandler(
    err: AppError, 
    req: Request, 
    res: Response, 
    _next: NextFunction
) {
    const statusCode = err.statusCode || 500;

    if (err.isOperational) {
        res.status(statusCode).json({
            status: "error",
            statusCode,
            success: false,
            message: err.message,
        });
        return;
    }

    // Programmer / Unknown Error: Never leak internal details
    const message = err.message || "Internal Server Error";
    res.status(statusCode).json({
        status: "error",
        statusCode,
        success: false,
        message,
    });
}
```

### How the Error Pipeline Works:
1. When an error occurs inside a controller or service, the controller catches it in a `try...catch` block.
2. The controller calls `next(error)`.
3. Express halts regular middleware and routes execution, jumping straight down the pipeline to `globalErrorHandler`.
4. If `err.isOperational === true`, the client receives the clean, informative message with the corresponding status code.
5. If `err.isOperational` is false/undefined, the error represents an unhandled bug. A generic response is sent to protect server security.

---

## 4. Error Translation in Business Logic

The service layer translates low-level database and third-party errors into clean domain `AppError` instances:

### 1. MongoDB Duplicate Key (Code 11000)
When a user attempts to register with an email that already exists:
```typescript
try {
    const user = await this.userRepository.createUser({...});
} catch (err: any) {
    if (err.code === 11000) {
        throw new AppError("Email already exists", 409);
    }
    throw err;
}
```
*Result*: The raw MongoDB database driver error `E11000 duplicate key error collection...` is translated into a clean `409 Conflict` HTTP response.

### 2. Zod Request Body Validation Errors
In `src/lib/validation/validation.ts`:
```typescript
const result = dto.safeParse(body);
if (!result.success) {
    const errMessage = result.error.issues.map(
        (issue) => `${String(issue.path?.[0] ?? "")} : ${issue.message}`
    );
    throw new AppError(errMessage.join(", "), 400);
}
```
*Result*: Multiple schema validation failures are formatted into a readable comma-separated string returned with `400 Bad Request`.

### 3. Rate-Limiting Bans
When failed logins reach 5 attempts:
```typescript
throw new AppError("Too many failed login attempts. Account Banned", 429);
```
*Result*: Returns standard HTTP `429 Too Many Requests`.

---

## 5. Current Implementation vs. Production Recommendations

| Feature | Current Implementation | Production Best Practice Recommendation |
| :--- | :--- | :--- |
| **Error Hierarchy** | `AppError` carries `statusCode` and `isOperational`. | Create specialized subclasses: `ValidationError(400)`, `UnauthorizedError(401)`, `NotFoundError(404)`. |
| **Structured Logging** | `logger.ts` exists in `src/pkg/logger/`. | Integrate `logger.error(err.message, { stack: err.stack, path: req.path })` inside `globalErrorHandler`. |
| **Process Crash Handlers** | `SIGINT` and `SIGTERM` handled in `server.ts`. | Add `process.on('unhandledRejection')` and `process.on('uncaughtException')` to log and gracefully terminate. |
| **Error Response Format** | `{ status: "error", statusCode, success: false, message }` | Follow RFC 7807 (Problem Details for HTTP APIs) for standardized error objects. |

