# Chapter 9: Dependencies, Coupling & SOLID Principles

This chapter examines the relationships between classes and files in the application, exploring how Dependency Injection operates in the codebase and conducting a comprehensive SOLID principles evaluation.

---

## 1. The Core Dependency Chain

The canonical flow of control follows a strict unidirectional pipeline:

```mermaid
graph LR
    Route["Route<br/>(Posts.Users.auth.router.ts)"] -->|Calls Handler| Controller["Controller<br/>(auth.controller.ts)"]
    Controller -->|Calls Domain Method| Service["Service<br/>(auth.service.ts)"]
    Service -->|Queries Data| Repository["Repository<br/>(user.repository.ts)"]
    Repository -->|Interacts with ODM| Model["Model<br/>(user.model.ts)"]
    Model -->|Executes Wire Protocol| Database[("MongoDB")]

    Service -.->|Direct Ops| Cache["Cache Provider<br/>(redis.ts)"]
    Service -.->|Sends Notifications| Email["Mail Provider<br/>(mailjet.ts)"]
```

### Why Does Each Dependency Exist?
1. **`Route -> Controller`**: The router only knows URL patterns and verbs (`POST /login`); it needs an endpoint function to execute. The Controller provides this.
2. **`Controller -> Service`**: The controller handles HTTP input and output; it delegates all business decision-making to the Service.
3. **`Service -> Repository`**: The service knows *what* business rules to apply; it delegates data persistence and querying to the Repository.
4. **`Repository -> Model`**: The repository translates high-level domain operations (`findByEmail`) into Mongoose ODM queries.
5. **`Model -> Database`**: The model translates JavaScript schema objects into BSON commands sent across the wire to MongoDB.

---

## 2. Dependency Injection (DI) in Practice

### What is Dependency Injection?
Instead of a class constructing its own dependencies inside its methods using `new ConcreteClass()`, the dependencies are "injected" from the outside (typically via the constructor).

### How Our Code Implements DI:
Look at `src/app/auth/service/auth.service.ts`:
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

Look at `src/app/auth/controller/auth.controller.ts`:
```typescript
export class AuthController {
    constructor(private readonly authService: AuthServices = defaultAuthService) {}
}
```

### Why Default Parameters Make this Powerful:
1. **Zero-Configuration Production Use**: When `server.ts` or `Posts.route.ts` imports the default singleton:
   ```typescript
   export const authController = new AuthController();
   ```
   TypeScript automatically supplies the live production singletons (`defaultUserRepo`, `mailJetProvider`, `cacheProvider`). No bulky IoC container (like InversifyJS) is needed!
2. **100% Mockable in Unit Tests**: When testing `AuthServices.register()` in an automated test, you can pass fake in-memory mock repositories and mock email providers without running MongoDB or Redis:
   ```typescript
   const mockUserRepo = { createUser: vi.fn(), findByEmail: vi.fn() };
   const mockMailer = { sendEmail: vi.fn() };
   const testService = new AuthServices(mockUserRepo as any, mockMailer as any);
   ```

---

## 3. SOLID Principles Evaluation

### 1. Single Responsibility Principle (SRP)
> *"A class should have one, and only one, reason to change."*

- **Applied**:
  - `AuthController`: Changes only when HTTP request/response formatting changes.
  - `UserRepository`: Changes only when user database schemas or query optimizations change.
  - `TokenService`: Changes only when JWT signing algorithms or token claims change.
  - `RedisCacheProvider`: Changes only when Redis client configurations change.

---

### 2. Open/Closed Principle (OCP)
> *"Software entities should be open for extension, but closed for modification."*

- **Applied**:
  - `AbstractRepository<T>`: To add support for a new entity (like `Post` or `Comment`), you do not modify `AbstractRepository`. You create a new subclass:
    ```typescript
    class PostRepository extends AbstractRepository<IPost> {
        constructor() { super(Post); }
    }
    ```
  - `MailProvider`: Adding a new email provider (like SendGrid or AWS SES) does not require changing `AuthServices`. You implement `MailProvider` and inject the new class.

---

### 3. Liskov Substitution Principle (LSP)
> *"Subtypes must be substitutable for their base types without altering correctness."*

- **Applied**:
  - Both `MailJetProvider` and `NodeMailerProvider` implement `MailProvider`:
    ```typescript
    export interface MailProvider {
        sendEmail(email: string, subject: string, html: string): Promise<void>;
    }
    ```
    `AuthServices` can receive either provider interchangeably. The calling code neither knows nor cares whether emails are dispatched via Mailjet's REST API or Nodemailer's SMTP connection.

---

### 4. Interface Segregation Principle (ISP)
> *"Clients should not be forced to depend on methods they do not use."*

- **Applied**:
  - Instead of one massive `AuthDto` containing all fields for all endpoints, the project defines lean, targeted interfaces:
    - `LoginDto`: `{ email, password }`
    - `SendOtpDto`: `{ email }`
    - `VerifyEmailDto`: `{ email, code, otp }`
    - `ForgetPasswordDto`: `{ email, code, newPassword }`

---

### 5. Dependency Inversion Principle (DIP)
> *"High-level modules should not depend on low-level modules. Both should depend on abstractions."*

- **Applied**:
  - `AuthServices` (high-level business rule engine) does not depend on the concrete `RedisCacheProvider` class. It depends on the `ICacheProvider` interface:
    ```typescript
    private readonly cache: ICacheProvider = cacheProvider
    ```
  - `AuthServices` does not depend directly on the concrete Mailjet client; it depends on `MailProvider`.

