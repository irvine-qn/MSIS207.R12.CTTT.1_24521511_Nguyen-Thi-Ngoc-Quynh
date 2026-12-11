# TASK DECOMPOSITION: UIT-S3T LAB 6 (EXERCISES 0–3 & SPRINTS 1–3)
**Course:** Advanced Web Development | **Team:** Smart Software System Team (S3T) – UIT, VNU-HCM
**Architecture Stack:** React 19 `createRoot` + TypeScript Strict + Zod v4, Vite, Express 5, Mongoose 8, Pusher (delta feed), Firebase v10+ Modular Auth, Cloudflare R2 / AWS S3 Presigned PUT (hoặc Cloudinary Signed Upload), MCP Server v2 (`@modelcontextprotocol/server`), AI SDK `ToolLoopAgent`, Playwright MCP, Vitest.

> Phạm vi file này: **Exercises 0.1 → 3.2 và In-Class Sprints 1 → 3** (slide 6–18, code contract slide 23–27). Homework 1–3 và Bonus (slide 19–21, 30–46) KHÔNG nằm trong phạm vi.

---

## Global Verification Contract (Mandatory Guardrails)
- [ ] **Zero Legacy Runtime:** Không `ReactDOM.render`, không `gridfs-stream` / `multer-gridfs-storage`, không Firebase v8 namespaced, không Mongoose callback, không `useNewUrlParser` / `useUnifiedTopology`.
- [ ] **Zero Leaked Secrets & Dead URLs:** Không `*.herokuapp.com`; secret storage (R2 Secret Key, Cloudinary API Secret) chỉ nằm ở `process.env` phía server; client chỉ dùng `VITE_*`; mọi `.env` được gitignore, có `.env.example`.
- [ ] **Strict Types & Runtime Schemas:** `tsc --noEmit` 0 lỗi; mọi payload qua mạng (API, Pusher, form) được parse bằng Zod.
- [ ] **Bounded Agent Loops:** Mọi agent loop có `stopWhen: isStepCount(n)` và `toolApproval: 'user-approval'` cho tool có thao tác ghi.
- [ ] **Automated Proof:** typecheck + Vitest + Playwright pass trước khi commit/defense.
- [ ] **Atomic Git Discipline:** Mỗi subtask = 1 commit Conventional Commits.

---

## Block 1 (0–40 MIN): Core Upgrade & Feed Hygiene

### Exercise 0.1: React 19 `createRoot`, TS Strict & Auth Hygiene
**Objective:** Sửa bug legacy p.5–6 & p.18: `ReactDOM.render`, keystroke auth storm, WCAG failures.

#### Subtasks & Implementation Checklist
- [ ] **Khởi tạo project Vite + React 19 + TypeScript strict** (`tsconfig.json` với `"strict": true`, script `typecheck: tsc --noEmit`).
- [ ] **Mount root (`src/main.tsx`):** `createRoot(container).render(<StrictMode><App /></StrictMode>)`, throw lỗi nếu thiếu `#root`.
- [ ] **Firebase v10 Modular (`src/lib/firebase.ts`):** import tree-shakeable (`initializeApp`, `getAuth`), config lấy từ `import.meta.env.VITE_FIREBASE_*`.
- [ ] **Kill keystroke auth storm:** `onAuthStateChanged` đăng ký trong `useEffect(..., [])`, return unsubscribe; KHÔNG dùng deps `[user, username]`.
- [ ] **Zod schema đăng nhập/đăng ký (`src/types/auth.ts`):** schema + `z.infer` type.
- [ ] **Accessible auth modal:** native `<dialog>`, `<label htmlFor={id}>` + `useId()`, `aria-invalid`, `aria-describedby`; xử lý bằng `<form onSubmit>` (không `onClick` ở button); bỏ `<center>`.
- [ ] **Acceptance Criteria:** gõ phím trong input không tạo thêm subscription auth (kiểm tra Network/console); 0 lỗi typecheck.

---

### Exercise 0.2: Native FormData, Stable Keys & Delta Feed Sync
**Objective:** Sửa bug legacy p.23, p.27, p.29: Node `form-data` crash, `postDat` typo, thiếu key, refetch toàn feed.

#### Subtasks & Implementation Checklist
- [ ] **Post contract (`src/types/post.ts`):** `PostSchema` (`_id, authorUid, username, caption, mediaUrl (url), createdAt (datetime)`) + `type Post`.
- [ ] **Bỏ package `form-data`:** dùng native `FormData` / `File` / `fetch`, không tự set header boundary multipart.
- [ ] **Feed render:** `key={post._id}`, không `console.log` trong JSX, thay `<div className="post__option">` bằng `<button>`.
- [ ] **Hook `src/hooks/useSocialFeed.ts`:** Pusher subscribe `posts` / event `inserted`, `PostSchema.safeParse`, merge delta với dedupe `_id` (`prev.some(...) ? prev : [doc, ...prev]`); cleanup `channel.unbind_all()`, `pusher.unsubscribe('posts')`, `pusher.disconnect()`.
- [ ] **Acceptance Criteria:** 0 cảnh báo key; nhận event realtime không gọi lại `GET /posts`; unmount đóng WebSocket.

---

## Block 2 (40–75 MIN): Storage Architecture & Express 5 Media API

### Exercise 1.1: Replacing GridFS with Presigned Storage
**Objective:** Áp dụng kiến trúc direct-upload 3 bước.

#### Subtasks & Implementation Checklist
- [ ] **Ghi tài liệu luồng 3 bước** (vào `AI_FAILURE_AUDIT.md`/README theo yêu cầu): (1) client xin signed URL kèm MIME + size, (2) client PUT binary thẳng lên R2/S3/Cloudinary, (3) client gửi JSON metadata (CDN URL + caption) về Express.
- [ ] **Chọn provider** (R2/S3 hoặc Cloudinary) và khai báo biến môi trường server trong `.env.example` (`R2_BUCKET`, `CDN_BASE_URL`, ... hoặc `CLOUDINARY_*`). **Cần người dùng cung cấp thông tin tài khoản storage.**
- [ ] **Acceptance Criteria:** không có package GridFS trong `package.json`.

---

### Exercise 1.2: Express 5 Signing API & Multer Security
**Objective:** Backend hygiene + security guardrails.

#### Subtasks & Implementation Checklist
- [ ] **Server bootstrap (`server/`):** Express 5, CORS allowlist, `mongoose.connect(process.env.MONGODB_URI)` không flag cũ, error middleware tập trung (Express 5 tự forward rejected promise).
- [ ] **Model `server/models/Post.ts`:** `authorUid (index)`, `username`, `caption`, `mediaUrl`, `{ timestamps: true }`, `PostSchema.index({ createdAt: -1 })`.
- [ ] **Route `GET /api/v2/posts`:** `find().sort({ createdAt: -1 }).limit(20).lean()`.
- [ ] **Signed URL guardrails:** bind `ContentType`, `expiresIn <= 300` (contract dùng 120s).
- [ ] **Multer (chỉ nếu proxy avatar nhỏ):** `multer >= 2.3.0`, `limits.fileSize <= 5MB`, kiểm tra magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47`).
- [ ] **Acceptance Criteria:** không callback Mongoose; không Unhandled Promise Rejection.

---

### SPRINT 1 (In-Class): #JusticeForHimassTanVuu Social Evidence Feed
**Contract:** Part 2, Slide 23.

#### Subtasks & Implementation Checklist
- [ ] **Interfaces `PostProps`, `StoryProps`** (strict TS).
- [ ] **`<StoriesStrip />`:** dải story incident log của người chơi.
- [ ] **`<EvidenceUploadForm />`:** shell form upload (chưa nối API).
- [ ] **`<PostStream />`:** render feed từ `useSocialFeed` / `usePusherDelta`, key `_id`.
- [ ] **Post actions Like / Verify / Share:** `<button aria-pressed aria-label>`.
- [ ] **Hook `usePusherDelta`:** prepend post mới, dedupe `_id` (có thể là `useSocialFeed` theo contract slide 23 — không tạo 2 hook trùng nội dung).
- [ ] **Acceptance Criteria:** 0 console warning, 0 lỗi key.

---

## Block 3 (75–120 MIN): Signed Upload Implementation

### SPRINT 2 (In-Class): Signed Direct Media Upload Pipeline
**Contract:** Part 2, Slides 24–25.

#### Subtasks & Implementation Checklist
- [ ] **Middleware `server/middleware/auth.ts` (`verifyFirebaseToken`):** đọc `Authorization: Bearer`, verify bằng Firebase Admin; thiếu/sai token → **401**.
- [ ] **Route `POST /api/v2/media/sign` (`server/routes/media.ts`):** Zod `SignRequestSchema` (`mimeType` ∈ jpeg/png/webp, `size <= 5MB`) → sai → **400**; tạo key `evidence/{uid}/{timestamp}.{ext}`, `PutObjectCommand` + `getSignedUrl(..., { expiresIn: 120 })`; trả `{ uploadUrl, publicUrl }`.
- [ ] **Route `POST /api/v2/posts`:** auth guard + Zod validate body, lưu `authorUid` từ token (không tin client).
- [ ] **Component `src/components/MediaUpload.tsx` (ImageUpload):** `useId` label; kiểm tra client 5MB + MIME trước khi xin chữ ký; gọi sign kèm Bearer token; PUT trực tiếp (XMLHttpRequest để có progress); thanh progress `<progress>` có animation; kiểm tra `response.ok` mọi bước.
- [ ] **Persist:** sau upload thành công POST `/api/v2/posts` với caption + `publicUrl`.
- [ ] **Acceptance Criteria:** file > 5MB / MIME sai → 400; không token → 401; grep bundle `dist/` không chứa secret storage.

---

## Block 4 (120–155 MIN): Agents for Web Dev & Governance

### Exercise 2.1: Custom MCP Server (v2 SDK)
#### Subtasks & Implementation Checklist
- [ ] **Package `mcp-audit-server/`:** `@modelcontextprotocol/server` + `zod/v4`, KHÔNG dùng `@modelcontextprotocol/sdk` v1 / `server.tool()` / `SSEServerTransport`.
- [ ] **Đăng ký tool bằng `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`.**
- [ ] **Stdio discipline:** log chỉ qua `console.error`; stdout chỉ JSON-RPC.
- [ ] **Error frame:** lỗi dự kiến trả `{ isError: true, content: [{ type: 'text', text }] }`.
- [ ] **(Nếu dùng Streamable HTTP):** bind `127.0.0.1`, sai Origin → 403.

### Exercise 2.2: ToolLoopAgent, Playwright MCP & DevTools MCP
#### Subtasks & Implementation Checklist
- [ ] **`agent/qaAgent.ts`:** `ToolLoopAgent` với `stopWhen: isStepCount(15)`, `toolApproval: { applyPatch: 'user-approval' }` (không dùng `maxSteps`).
- [ ] **Kết nối `@playwright/mcp`** lấy `browser_snapshot` (accessibility tree).
- [ ] **(Tùy chọn) `chrome-devtools-mcp`** đo LCP/INP, CORS, console errors.

### Exercise 3.1: AGENTS.md & Verification CI Gates
#### Subtasks & Implementation Checklist
- [ ] **`AGENTS.md` tại root:** tech stack, setup, lệnh verify (`npm run typecheck`, `npm run test`, `npx playwright test`), forbidden patterns.
- [ ] **Scripts `package.json`:** `typecheck`, `lint` (ESLint), `test` (Vitest), Playwright E2E.
- [ ] **Vitest:** test bug-first (401/500, `response.ok`, AbortController) — không mock fetch thiếu `ok`/`status`.
- [ ] **Playwright E2E:** luồng feed chính.

### SPRINT 3 (In-Class): Web-Dev Audit & QA Agent
**Contract:** Part 2, Slides 26–27.

#### Subtasks & Implementation Checklist
- [ ] **Tool `check_env_leaks`:** quét `src/` tìm hardcoded key, `.env` không gitignore, URL Heroku; có `outputSchema` + `structuredContent`.
- [ ] **Tool `audit_wcag_buttons`:** quét component tìm `<div onClick>` / button thiếu aria; có `outputSchema` + `structuredContent`.
- [ ] **Defect test:** cài 1 secret giả + 1 button không label → tool phát hiện, trả `isError: true`.
- [ ] **Playwright MCP snapshot audit** trên Social Feed của Sprint 1.
- [ ] **Acceptance Criteria:** CI local (typecheck, test, e2e) pass toàn bộ.

---

## Block 5 (155–180 MIN): Career Readiness & Live Defense

### Exercise 3.2: 2026 Web Dev Hiring Skills
- [ ] Chuẩn bị giải thích (không AI) kiến trúc upload & bảo mật: vì sao bỏ GridFS, vì sao presigned URL ngắn hạn chặn ghi tùy ý lên server.
- [ ] Chuẩn bị 4 challenge slide 28 (Multer GHSA, race delta feed, MCP outputSchema, review PR 20 dòng).

### Deliverable: `AI_FAILURE_AUDIT.md` (15%)
- [ ] Mỗi lỗi AI ghi đủ 4 phần: (1) Prompt, (2) Output sai, (3) Root-cause, (4) Fix đã verify + commit hash, kèm ngày.
