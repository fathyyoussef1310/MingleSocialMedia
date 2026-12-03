# Posts Feature Implementation Plan & TODO Tasks

## 1. Architectural Overview & Design Pattern

The Posts feature will strictly adhere to the layered architecture, Dependency Injection (DI) pattern with `tsyringe`, and Repository Pattern already established in the application.

```
Incoming Request
      │
      ▼
┌──────────────┐
│ Express Route│  (src/app/posts/Posts.Users.auth.router.ts)
└──────┬───────┘  - Protected by authGuard middleware
       │          - Resolves PostController via container.resolve(Tokens.PostController)
       ▼
┌──────────────────┐
│ PostController   │  (src/app/posts/post.controller.ts)
└──────┬───────────┘  - Validates request body/params using Zod DTOs
       │              - Extracts authenticated userId from req.user.sub
       ▼              - Delegates to PostService
┌──────────────────┐
│ PostService      │  (src/app/posts/post.service.ts)
└──────┬───────────┘  - Enforces business rules (ownership, authorization, constraints)
       │              - Handles pagination defaults and data transformation
       ▼              - Injected with PostRepository via Tokens.PostRepository
┌──────────────────┐
│ PostRepository   │  (src/app/posts/post.repository.ts)
└──────┬───────────┘  - Extends AbstractRepository<IPost>
       │              - Encapsulates database queries (soft-delete filters, populate, sorting)
       ▼
┌──────────────────┐
│ Mongoose Post    │  (src/lib/models/post.model.ts & PostsInterface.ts)
└──────────────────┘  - Mongoose schema with timestamps and index optimization
```

---

## 2. Database Design Alignment (`Docs/db-design.md`)

According to `Docs/db-design.md`, the Post model requires:

| Field | Type | Required | Description |
|---|---|---|---|
| `_id` / `id` | `ObjectId` / `string` | Yes | Unique identifier |
| `content` | `string` | Yes | Main body text (min 3, max 1000 chars) |
| `title` | `string` | Yes | Headline title (min 3, max 100 chars) |
| `userId` | `ObjectId` (ref: `User`) | Yes | Foreign key reference to post author |
| `allowComments` | `boolean` | No (default: `true`) | Flag controlling whether users can comment |
| `commentsCount` | `number` | No (default: `0`) | Counter for comments |
| `reactionsCount` | `number` | No (default: `0`) | Counter for reactions (likes, etc.) |
| `isDeleted` | `boolean` | No (default: `false`) | Soft-delete flag |
| `createdAt` | `Date` | Generated | Document creation timestamp |
| `updatedAt` | `Date` | Generated | Document update timestamp |

> **Note on `id` field**: In `src/lib/models/post.model.ts`, there was a custom `id: { type: String, required: true }`. In MongoDB, documents automatically get `_id: ObjectId`. To ensure seamless creation without requiring clients to supply an arbitrary ID string, the schema should either auto-generate a UUID/string or alias Mongoose `_id`. Furthermore, `isDeleted` and `{ timestamps: true }` must be added to match `Docs/db-design.md`.

---

## 3. API Endpoints Specification

| Method | Endpoint | Auth | Description | Request Body / Params |
|---|---|---|---|---|
| `POST` | `/api/posts` | Required | Create a new post | `{ title, content, allowComments? }` |
| `GET` | `/api/posts` | Optional/Public | Get feed of posts (paginated) | Query: `?page=1&limit=10&search=` |
| `GET` | `/api/posts/me` | Required | Get current user's posts | Query: `?page=1&limit=10` |
| `GET` | `/api/posts/:id` | Optional/Public | Get single post details by ID | Param: `id` |
| `PATCH` | `/api/posts/:id` | Required (Author) | Update post content/title/settings | `{ title?, content?, allowComments? }` |
| `DELETE` | `/api/posts/:id` | Required (Author/Admin) | Soft-delete a post | Param: `id` |
| `PATCH` | `/api/posts/:id/toggle-comments` | Required (Author) | Toggle comment permission | None (flips `allowComments`) |

---

## 4. Implementation Steps (TODO Tasks)

### Phase 1: Models & Interfaces
- [ ] **Task 1.1**: Update `src/lib/interface/PostsInterface.ts`
  - Add `isDeleted?: boolean`.
  - Add `createdAt?: Date` and `updatedAt?: Date`.
  - Align `id` / `_id` type definitions with Mongoose `Document`.
- [ ] **Task 1.2**: Update `src/lib/models/post.model.ts`
  - Add `isDeleted: { type: Boolean, default: false }`.
  - Enable `{ timestamps: true }` option on schema.
  - Add compound indexes: `{ userId: 1, createdAt: -1 }` and `{ isDeleted: 1, createdAt: -1 }` for optimized feed retrieval.

### Phase 2: DTOs & Validation Schemas
- [ ] **Task 2.1**: Create `src/app/posts/dto/post.dto.ts`
  - `CreatePostDto` and Zod schema (`createPostSchema`):
    - `title`: string, min 3, max 100
    - `content`: string, min 3, max 1000
    - `allowComments`: boolean optional (default: true)
  - `UpdatePostDto` and Zod schema (`updatePostSchema`):
    - `title`: optional string, min 3, max 100
    - `content`: optional string, min 3, max 1000
    - `allowComments`: optional boolean
  - `PostQueryDto` and Zod schema (`postQuerySchema`):
    - `page`: optional number string (default 1)
    - `limit`: optional number string (default 10)
    - `search`: optional string

### Phase 3: Repository Layer
- [ ] **Task 3.1**: Enhance `src/app/posts/post.repository.ts`
  - Inherit core operations from `AbstractRepository<IPost>`.
  - Implement post-specific data access methods:
    - `findActiveById(id: string)`: Finds post by `_id` where `isDeleted !== true`, populating author profile (`userName`, `profileImage`).
    - `findFeed(options: { skip: number; limit: number; search?: string })`: Fetches paginated active posts sorted by `createdAt: -1`, populating author.
    - `findUserPosts(userId: string, options: { skip: number; limit: number })`: Fetches active posts belonging to a specific user.
    - `softDelete(id: string)`: Sets `isDeleted: true`.
    - `countActive(filter?: any)`: Counts active posts for pagination metadata.

### Phase 4: Service Layer
- [ ] **Task 4.1**: Implement business logic in `src/app/posts/post.service.ts`
  - Inject `PostRepository` via `@inject(Tokens.PostRepository)`.
  - `createPost(userId: string, data: CreatePostDto)`: Persists post linked to author.
  - `getFeed(query: PostQueryDto)`: Computes pagination (skip/limit), returns posts list with total count and page metadata.
  - `getPostById(postId: string)`: Retrieves post; throws `AppError(404)` if not found or deleted.
  - `getUserPosts(userId: string, query: PostQueryDto)`: Retrieves active posts for the authenticated user.
  - `updatePost(postId: string, userId: string, updateData: UpdatePostDto)`:
    - Verifies post exists and is not deleted.
    - Checks ownership (`post.userId.toString() === userId.toString()`); throws `AppError(403)` if unauthorized.
    - Updates and returns updated post.
  - `deletePost(postId: string, userId: string, userRole?: string)`:
    - Verifies post exists and ownership (or `role === 'admin'`).
    - Performs soft-delete.
  - `toggleComments(postId: string, userId: string)`:
    - Verifies post exists and author ownership.
    - Inverts `allowComments` boolean and saves.

### Phase 5: Controller Layer
- [ ] **Task 5.1**: Implement HTTP handler methods in `src/app/posts/post.controller.ts`
  - Decorated with `@injectable()`.
  - Injected with `PostService` via `@inject(Tokens.PostService)`.
  - Handlers:
    - `createPost`: Validates body using `validateBody(createPostSchema, req.body)`, passes `req.user.sub`, returns 201.
    - `getFeed`: Parses query parameters, calls `getFeed`, returns 200 with pagination payload.
    - `getPostById`: Extracts `req.params.id`, returns 200.
    - `getMyPosts`: Calls `getUserPosts` using `req.user.sub`, returns 200.
    - `updatePost`: Validates body, checks ownership, returns 200.
    - `deletePost`: Calls `deletePost`, returns 200 with success confirmation.
    - `toggleComments`: Toggles comment capability, returns 200.

### Phase 6: Routing & Dependency Injection Integration
- [ ] **Task 6.1**: Configure routes in `../src/app/posts/Posts.route.ts`
  - Resolve `postController` from `container.resolve<PostController>(Tokens.PostController)`.
  - Mount endpoints with `authGuard` on protected routes.
- [ ] **Task 6.2**: Mount posts router in `src/routes.ts`
  - Add `import postRoutes from "./app/posts/route";` and `router.use("/posts", postRoutes);`.
- [ ] **Task 6.3**: Verify DI registration in `src/lib/di/container.ts` and `src/lib/di/tokens.ts`
  - Ensure `Tokens.PostController`, `Tokens.PostService`, and `Tokens.PostRepository` are registered.

### Phase 7: Verification & Testing
- [ ] **Task 7.1**: Codebase sanity & build check
  - Run type checking and module evaluation script to ensure zero errors.
- [ ] **Task 7.2**: Verify comments rule
  - Ensure NO comments are added to `src/app/*` files in adherence to project rules.

---

## 5. Security & Validation Rules

1. **Authorization**:
   - `req.user.sub` (from `authGuard`) is required for `POST /api/posts`, `PATCH /api/posts/:id`, `DELETE /api/posts/:id`, and `GET /api/posts/me`.
   - Post mutation or deletion strictly verifies that `post.userId.toString() === req.user.sub` unless the user role is `admin`.
2. **Input Validation**:
   - Title and content sanitized and bounded (prevents empty posts or excessively large payloads).
3. **Soft Deletion**:
   - Deleted posts are marked `isDeleted: true` and excluded from regular queries and feed listings.
