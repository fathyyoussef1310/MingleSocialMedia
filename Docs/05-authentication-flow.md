# Chapter 5: Authentication & Security Workflows

The authentication system is the most sophisticated module in the application. It incorporates cryptographic hashing, multi-layer OTP verification, two-factor authentication (2FA), brute-force rate-limiting, and refresh token rotation with token family reuse detection.

---

## 1. Authentication Architecture Overview

```mermaid
graph TD
    Client["Client App"] -->|1. Register / Login| AuthRouter["Auth Router (Posts.Users.auth.router.ts)"]
    AuthRouter --> AuthController["Auth Controller (auth.controller.ts)"]
    AuthController --> AuthService["Auth Service (auth.service.ts)"]
    
    subgraph Security_Subsystem ["Security & Storage Subsystem"]
        AuthService --> Bcrypt["Bcrypt (hashPas.ts)"]
        AuthService --> TokenService["Token Service (token.service.ts)"]
        AuthService --> RedisCache["Redis Cache (redis.ts)"]
        AuthService --> UserRepo["User Repository (user.repository.ts)"]
        AuthService --> OtpRepo["OTP Repository (otp.repository.ts)"]
        AuthService --> RefreshRepo["Refresh Token Repo (refreshToken.repository.ts)"]
        AuthService --> Mailer["MailJet Provider (mailjet.ts)"]
    end
```

---

## 2. The Core Authentication Workflows

### 1. User Registration & OTP Activation Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant Service as AuthServices
    participant Bcrypt as Bcrypt
    participant UserRepo as UserRepository
    participant Redis as Redis
    participant Mailer as MailJetProvider

    Client->>Controller: POST /api/auth/register {userName, email, password}
    Controller->>Service: register(userData)
    Service->>Bcrypt: hashPassword(password)
    Bcrypt-->>Service: Hashed password
    Service->>UserRepo: createUser({..., isVerified: false})
    UserRepo-->>Service: User record created
    Service->>Redis: SET OTP:email (5 min TTL)
    Service->>Mailer: sendEmail(email, "Verification Code", code)
    Service-->>Controller: Sanitized Public User
    Controller-->>Client: 201 Created

    Note over Client,Controller: User receives email and submits OTP
    Client->>Controller: POST /api/auth/verify-account {email, code}
    Controller->>Service: verifyAccount({email, code})
    Service->>Redis: GET OTP:email
    alt OTP Matches
        Service->>Redis: DEL OTP:email
        Service->>UserRepo: updateUserByEmail(email, {isVerified: true})
        Service-->>Controller: Updated User
        Controller-->>Client: 200 OK Account Verified
    else Invalid or Expired OTP
        Service-->>Controller: Throws AppError("Invalid OTP code!", 400)
        Controller-->>Client: 400 Bad Request
    end
```

#### Detailed Execution:
1. **Password Hashing**: `hashPassword(userData.password)` uses `bcrypt.hash(password, 10)` in `src/lib/utils/hashPas.ts`.
2. **User Persistence**: Saves the user with `isVerified: false`.
3. **Dual OTP Storage**:
   - `createAndStoreOtp(email)` writes to MongoDB `Otp` collection (with a TTL index) AND writes to Redis with `EX 300` (5 minutes).
   - Redis provides sub-millisecond retrieval; MongoDB acts as a durable fallback.
4. **Verification**: `validateAndConsumeOtp(email, code)` compares the provided code. Upon match, the OTP is instantly deleted from both Redis and MongoDB to prevent replay attacks.

---

### 2. Login, Brute-Force Rate Limiting & 2FA Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant Service as AuthServices
    participant Redis as Redis
    participant UserRepo as UserRepository
    participant Bcrypt as Bcrypt
    participant TokenService as TokenService

    Client->>Controller: POST /api/auth/login {email, password}
    Controller->>Service: login({email, password})
    
    Service->>Redis: GET login_banned:email
    alt User is Banned
        Service-->>Client: 429 Too Many Requests ("Account Banned")
    end

    Service->>UserRepo: checkUserByEmail(email)
    alt User not found or Not Verified
        Service-->>Client: 401 Unauthorized / 403 Forbidden
    end

    Service->>Bcrypt: comparePassword(password, user.password)
    alt Password Mismatch
        Service->>Redis: Increment login_tries:email
        alt Attempts >= 5
            Service->>Redis: SET login_banned:email (15 min TTL)
            Service->>Redis: DEL login_tries:email
            Service-->>Client: 429 Too Many Requests ("Account Banned")
        else Attempts < 5
            Service-->>Client: 401 Unauthorized ("X attempts remaining")
        end
    end

    Service->>Redis: DEL login_tries:email (Reset counter on success)

    alt Two-Step Verification (2FA) is Enabled
        Service->>Service: createAndStoreOtp(email)
        Service->>Service: sendEmail(2FA code)
        Service-->>Client: 200 OK {requires2FA: true, message: "OTP sent"}
    else Standard Login
        Service->>TokenService: issuePair(user, randomFamilyUUID)
        TokenService-->>Service: {accessToken, refreshToken}
        Service-->>Client: 200 OK {accessToken, refreshToken, user}
    end
```

#### Brute-Force Protection Rules:
- **Max Tries**: 5 failed login attempts.
- **Tries Counter Key**: `login_tries:<email>` with a 15-minute sliding TTL.
- **Ban Trigger**: Upon the 5th consecutive failure, `login_banned:<email>` is set in Redis with a 15-minute TTL (`BAN_TTL_MS`).
- **Counter Reset**: A single successful login deletes `login_tries:<email>`, resetting the count to zero.

---

### 3. Token Architecture: Access Tokens vs. Refresh Tokens

The application employs a dual-token authentication model:

```mermaid
classDiagram
    class AccessToken {
        +Payload: sub (UserId)
        +Payload: email
        +Payload: role
        +Lifetime: 15 minutes
        +Secret: config.jwt.accessSecret
        +Storage: Memory / Auth Header
    }
    class RefreshToken {
        +Payload: sub (UserId)
        +Payload: family (UUID)
        +Payload: jti (UUID)
        +Lifetime: 7 days
        +Secret: config.jwt.refreshSecret
        +Storage: Database (Hashed)
    }
```

- **Access Token**: Short-lived (15 minutes). Cryptographically signed with HMAC SHA-256. Carries user authorization details. The backend verifies it statelessly without querying the database on every HTTP request.
- **Refresh Token**: Long-lived (7 days). Used exclusively to obtain new access tokens without requiring the user to re-enter their password.

---

### 4. Refresh Token Rotation & Theft Detection (Family Revocation)

To prevent stolen refresh tokens from providing permanent access, the application implements **Refresh Token Rotation with Automatic Family Revocation**:

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant Service as AuthServices
    participant TokenService as TokenService
    participant RefreshRepo as RefreshTokenRepository

    Client->>Controller: POST /api/auth/refresh-token {refreshToken}
    Controller->>Service: refreshSession(refreshToken)
    Service->>TokenService: verifyRefresh(refreshToken)
    Service->>TokenService: hash(refreshToken) -> SHA-256
    Service->>RefreshRepo: findByHash(tokenHash)

    alt Token Already Revoked (Replay Attack Detected!)
        Note over Service,RefreshRepo: A revoked token was submitted! Attacker intercepted it.
        Service->>RefreshRepo: revokeFamily(stored.family)
        Service-->>Client: 401 Unauthorized ("Token reuse detected")
    else Valid Active Token
        Service->>RefreshRepo: revokeIfActive(stored._id)
        Service->>TokenService: issuePair(user, stored.family)
        Note over Service: Issues NEW accessToken + NEW refreshToken in same family
        Service-->>Client: 200 OK {accessToken, refreshToken}
    end
```

#### How Replay Attack Protection Works:
1. When a refresh token is used, `revokeIfActive(id)` marks it as revoked (`revokedAt = new Date()`).
2. A new refresh token is issued sharing the same `family` ID.
3. If an attacker stole the previous token and tries to use it later, the server finds `stored.revokedAt !== null`.
4. The server realizes an unauthorized party possesses tokens from this session.
5. It executes `revokeFamily(family)`: **all active tokens in that entire session family are instantly revoked**, terminating access for both the attacker and the legitimate user and forcing re-authentication.

---

### 5. Authentication Guard Middleware (`../src/lib/Middleware`)

Private routes require the `authGuard` middleware:
```typescript
function authGuard(req: Request, res: Response, next: NextFunction) {
    try {
        const token = req.cookies?.access_token || req.headers.authorization?.split(" ")[1];
        if (!token) {
            throw new AppError("Access token is missing", 401);
        }
        req.user = jwt.verify(token, config.jwt.secret) as JwtPayload;
        next();
    } catch (error) {
        next(error);
    }
}
```
- Inspects incoming cookies or the `Authorization: Bearer <token>` header.
- Verifies the cryptographic signature using `config.jwt.secret`.
- Populates `req.user` with `{ sub, email, role }`.
- Downstream route handlers access `req.user` with full TypeScript type safety (enabled by module augmentation in `src/lib/interface/requestInterface.ts`).

---

### 6. Google OAuth2 Authentication (`loginWithGoogle`)
1. Client completes Google Sign-In on the frontend and receives an `idToken`.
2. Client sends `POST /api/auth/login-with-google` with `{ idToken }`.
3. In `src/lib/utils/googleauth.ts`, `OAuth2Client.verifyIdToken({ idToken, audience })` verifies Google's cryptographic signature and validates token expiry.
4. If valid, `AuthServices.loginWithGoogle` checks if a user exists with `payload.email`.
5. If the user does not exist, a new user account is automatically provisioned (`provider: Provider.GOOGLE`, `isVerified: true`).
6. Standard Access and Refresh token pairs are issued.

