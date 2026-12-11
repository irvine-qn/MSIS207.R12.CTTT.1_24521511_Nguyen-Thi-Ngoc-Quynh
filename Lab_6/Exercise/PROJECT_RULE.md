
# SAU ĐÂY LÀ CÁC YÊU CẦU PHẢI CỰC KỲ CHÚ Ý TRONG KHI CODE PROJECT:

# 1. Về nội dung code cơ bản

- Không được tự ý xóa thư mục/ files hay dòng code.
- Không được hardcode, đặc biệt là đối với UI, cần phải thông báo tôi về việc phải thay đổi/ thêm bất kỳ hình ảnh gì. Không tự ý gen link ảnh, không được xóa file.
- Phải đọc file `task_decomposition.md` trước khi thực hiện code. Phải làm theo đúng yêu cầu của file .md, không được bịa nội dung.
- Không tự ý thêm chức năng hay comment line khi tôi không yêu cầu.
- Cập nhật từng bước một, không được tự ý commit line của tôi.
- Chia đúng file và thư mục/ vị trí cần thiết của nó. Không được tự ý thêm folder.
- Đặt tên file phải logic, dễ hiểu.
- Không được thêm file trùng nội dung với file đã có sẵn.
- Trường hợp tạo 1 file mới, phải thông báo tôi về việc này, đồng thời phải so sánh với các file cũ/ các file có tên tương tự để đảm bảo nó có tồn tại hay chưa. Nếu nó tồn tại thì không được tạo file mới.
- CỰC KỲ QUAN TRỌNG: CHỈ THỰC HIỆN NỘI DUNG TÔI YÊU CẦU VÀ DỰA VÀO FILE `task_decomposition.md` ĐỂ THỰC HIỆN NÓ. TUYỆT ĐỐI KHÔNG ĐƯỢC HOÀN THÀNH TOÀN BỘ FILE TRONG 1 LẦN.
- Chỉnh sửa lại comment line trong code nếu nó cực kỳ quan trọng: chỉ đặt chữ, không có các ký tự đặc biệt, ghi ngắn gọn và đầy đủ. Đối với các comment line ko cần thiết thì xóa đi.
- Mọi thông tin tài khoản (Firebase, Pusher, R2/S3/Cloudinary, MongoDB) phải hỏi tôi, không tự bịa giá trị.

# 2. Tech Stack & Architectural Contract

Ưu tiên chuẩn Production React 19 + TypeScript Strict, Zod runtime schema, Signed Direct Media Upload & Custom MCP Agent.

* **Core Stack (Frontend)**: React 19 (`createRoot`), Vite, TypeScript `strict: true`, Zod v4, React Router v7, Scoped CSS Modules, Native HTML5, Firebase v10+ Modular SDK, `pusher-js`.
* **Backend Core**: Express 5 (native async error handling), Mongoose 8, Firebase Admin (verify Bearer token), `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` (R2/S3) hoặc `cloudinary` v2 signed upload.
* **Agent Stack**: `@modelcontextprotocol/server` (v2, spec 2026-07-28) + `zod/v4`, AI SDK `ToolLoopAgent`, `@playwright/mcp`, (tùy chọn) `chrome-devtools-mcp`.
* **Verification Stack**: `tsc --noEmit`, ESLint, Vitest, Playwright.
* **Strict Dependency Ban**:
  * **CẤM** Tailwind CSS, Bootstrap, jQuery, CDN CSS/JS bên ngoài.
  * **CẤM** UI Kit cũ (Material-UI v4 `makeStyles`, Ant Design v4), styled-components v5, package legacy (`react-media`, `typeface-roboto`, `react-ticker`).
  * **CẤM** `gridfs-stream`, `multer-gridfs-storage`, package Node `form-data` trong client, Firebase v8 namespaced, `@modelcontextprotocol/sdk` v1, Create React App.
  * **CẤM** endpoint `*.herokuapp.com`.
  * **CẤM** hardcode connection string / secret. Server bắt buộc `process.env`, client chỉ `import.meta.env.VITE_*`. Mọi `.env` phải gitignore và có `.env.example`.

### Danh sách các API và anti-patterns bị CẤM:

| Lĩnh vực | Bị CẤM (Anti-Patterns) | BẮT BUỘC sử dụng (Modern Standard) |
| :--- | :--- | :--- |
| **Lifecycle** | `ReactDOM.render()`, Class Components, `Component.defaultProps` | `createRoot` + `<StrictMode>`, Functional Components, ES6 Default Parameters. |
| **Types** | `any`, dữ liệu mạng không kiểm tra | TS strict + Zod `safeParse`/`parse` ở mọi biên (API, Pusher, form). Type lấy bằng `z.infer`. |
| **Auth** | `useEffect([user, username])` đăng ký lại `onAuthStateChanged` mỗi phím gõ | Đăng ký 1 lần `useEffect(..., [])` + return unsubscribe. |
| **Forms** | Validation Waterfalls bằng `useEffect`, `onClick` trên button submit | Derived State trong render, `<form onSubmit>`, native `FormData`. |
| **Feed** | Refetch toàn bộ `/posts` khi có event, thiếu `key`, `console.log` trong JSX, `<div>` clickable | Delta merge dedupe `_id`, `key={post._id}`, `<button aria-pressed aria-label>`, cleanup `unbind_all` + `unsubscribe` + `disconnect`. |
| **Media** | GridFS, upload binary qua RAM server | Presigned PUT (`expiresIn <= 300`, bind `ContentType`) hoặc Cloudinary signed params; chỉ lưu CDN URL vào MongoDB. |
| **Backend** | Mongoose callback, `useNewUrlParser`, `useUnifiedTopology`, tin `authorUid` từ client | Express 5 async + error middleware, `authorUid` lấy từ token đã verify, `timestamps: true`, index `{ createdAt: -1 }`. |
| **Multer** | Multer < 2.3.0, không giới hạn size | `multer >= 2.3.0`, `limits.fileSize <= 5MB`, kiểm tra magic bytes. |
| **MCP** | `server.tool()`, `SSEServerTransport`, log ra stdout, throw làm sập process | `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`, log `console.error`, trả `isError: true`, có `structuredContent`. |
| **Agent** | `maxSteps`, tool ghi file không cần duyệt | `stopWhen: isStepCount(15)`, `toolApproval: { applyPatch: 'user-approval' }`. |
| **Testing** | Mock fetch `{ json: async () => [] }` thiếu `ok`/`status` | Test bug-first: 401/500, `response.ok`, AbortController, timeout. |

# 3. SEMANTIC JSX & ACCESSIBILITY (A11Y) CONTRACT

* **Zero Div-Soup Mandate**: dùng `<main>`, `<section>`, `<article>`, `<header>`, `<nav>`, `<output>`, `<time dateTime>`; Key-Value dùng `<dl>/<dt>/<dd>`; modal dùng native `<dialog>`; cấm `<center>`.
* **Accessible Controlled Forms**: mọi control có `<label htmlFor={id}>` qua `useId()`; lỗi gắn `aria-invalid` + `aria-describedby`.
* **Interactive Actions**: Like / Verify / Share là `<button>` có `aria-pressed` và `aria-label`; touch target tối thiểu 44x44px; có `focus-visible`.
* **Media & Code-Splitting**: `React.lazy` luôn bọc `<Suspense fallback={<Skeleton aria-busy="true" />}>`; ảnh có `alt`, `width`, `height`, `loading="lazy"`, HTTPS; tiến trình upload dùng `<progress>`.
* **Viewport 375px**: Mobile-First, không cuộn ngang, CSS Grid/Flexbox, cấm width cứng.

# 4. STATE MANAGEMENT & HOOK HYGIENE

* **Derived State**: errors, isValid, danh sách lọc tính trong render / `useMemo`, không lưu qua `useEffect`.
* **Immutability**: CẤM `.push()`, `.sort()` trên state; dùng spread, `.toSorted()`. Cập nhật feed bằng functional updater `setPosts(prev => ...)`.

# 5. EFFECT LIFECYCLE & ASYNC SAFETY

* **AbortController**: fetch trong `useEffect` bắt buộc truyền `signal`; guard `if (!controller.signal.aborted)` ở `try`, `catch`, `finally`. CẤM biến cờ `didCancel`.
* **Response check**: mọi `fetch` phải kiểm tra `response.ok` trước khi `.json()`.
* **Teardown**: mọi subscription (Firebase auth, Pusher) phải được hủy trong cleanup của `useEffect`.

# 6. AI GOVERNANCE & ANTI-MONOLITHIC WORKFLOW

* **Quy trình 4 bước bắt buộc**:
  1. **Functional Slicing**: Phân rã bài toán vào `task_decomposition.md`.
  2. **Contract-First Definition**: Định nghĩa TS Interfaces / Zod Schema / API Contract trước khi sinh code.
  3. **Atomic Generation**: Mỗi lần chỉ sinh code cho **MỘT** sub-task.
  4. **Contract Verification**: Kiểm thử bằng DevTools / typecheck / Vitest / Playwright trước khi commit.
* **Tệp bắt buộc (Deliverables)**: `PROJECT_RULE.md`, `task_decomposition.md`, `AGENTS.md` (root), `AI_FAILURE_AUDIT.md`, `.env.example`.

# 7. FULL-STACK VERIFICATION & GIT DISCIPLINE

* **Verification Contract**:
  * Payload POST phải validate bằng Zod ở cả client và server (cùng rule).
  * `/api/v2/media/sign` và `/api/v2/posts` (POST): thiếu/sai token → 401; MIME sai hoặc > 5MB → 400.
  * CORS allowlist, không Unhandled Promise Rejection.
  * Bundle client (`dist/`) không chứa R2 Secret Key / Cloudinary API Secret.
* **Atomic Commit Standard**: mỗi commit 1 thay đổi, Conventional Commits (vd `feat: add signed media upload route`), tối thiểu 10 commit.

# 8. LAB 6 EXERCISE CONTRACT: #JUSTICEFORHIMASSTANVUU SOCIAL EVIDENCE FEED & WEB-DEV QA AGENT

* **Phạm vi**: Exercises 0.1–3.2 + Sprint 1–3 (slide 7–18), code contract Part 2 slide 23–27. Homework và Bonus không thuộc phạm vi.
* **Sprint 1 – Social Evidence Feed**: `<StoriesStrip />`, `<EvidenceUploadForm />`, `<PostStream />`; interface `PostProps`, `StoryProps`; `PostSchema` Zod trong `src/types/post.ts`; hook delta Pusher dedupe `_id` (`useSocialFeed`).
* **Sprint 2 – Signed Direct Upload**: `POST /api/v2/media/sign` (Firebase Bearer guard + Zod, MIME jpeg/png/webp, <= 5MB, `expiresIn` 120s); `MediaUpload` component PUT thẳng lên storage có progress bar; sau đó `POST /api/v2/posts` lưu caption + CDN URL; `GET /api/v2/posts` sort `createdAt: -1`, `limit(20)`, `lean()`.
* **Sprint 3 – Web-Dev QA Agent**: MCP server v2 với tool `check_env_leaks` và `audit_wcag_buttons` (có `outputSchema`, `structuredContent`, phát hiện defect cài sẵn trả `isError: true`); `ToolLoopAgent` bounded; `AGENTS.md` root; Playwright MCP snapshot audit trên feed Sprint 1.
* **Deliverable riêng**: `AI_FAILURE_AUDIT.md` (15%) – mỗi lỗi AI ghi ngày, (1) prompt, (2) output sai, (3) root-cause kiến trúc, (4) fix đã verify + commit hash.
* **Hard Penalty (-20 điểm)**: commit secret/API key, URL Heroku, import gridfs-stream, tool agent ghi file không có approval.
