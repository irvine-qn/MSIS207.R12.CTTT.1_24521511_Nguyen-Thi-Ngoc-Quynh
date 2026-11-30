# TASK DECOMPOSITION: UIT-S3T LAB 5 (EXERCISES 0–3)
**Course:** Advanced Web Development | **Team:** Smart Software System Team (S3T) – UIT, VNU-HCM  
**Architecture Stack:** React 19 (Pure `useReducer` & Split Context), Express 5, Mongoose 8, MongoDB Change Streams, Pusher WebSockets, Firebase v10+ Modular SDK, W3C WebMCP (`navigator.modelContext`).

---

## Global Verification Contract (Mandatory Guardrails)
Every task across Exercises 0.1–3.2 must strictly adhere to the following engineering invariants:
- [ ] **Zero WebSocket Leaks:** Exactly **1** active WebSocket connection maintained across 20+ real-time messages (verified via Chrome DevTools Network -> WS tab).
- [ ] **Zero Redundant `useEffect` Hooks:** All pagination slices, filters, and derived UI states must be computed purely during the render pass (or memoized via `useMemo`), never stored in secondary `useState` via `useEffect`.
- [ ] **Zero Committed API Secrets:** All credentials must reside in `.env` (gitignored) and be documented in `.env.example` using `VITE_*` prefixes for client-side variables.
- [ ] **Mandatory Human-in-the-Loop Consent:** All state-mutating W3C WebMCP tools must await `client.requestUserInteraction()` (or `navigator.modelContext.requestUserInteraction()`) prior to executing mutations.
- [ ] **Atomic Git Discipline:** Every exercise must be backed by clean, descriptive, atomic Git commits.

---

## Block 1: State Management & Derived Rendering Foundation

### Exercise 0.1: Pure `useReducer` & Split Context Architecture
**Objective:** Bridge Lab 4's monolithic `FormContext` to Lab 5's decoupled state management, eliminating full sub-tree re-renders on live data updates and fixing legacy React 3 & React 6 bugs.

#### Subtasks & Implementation Checklist
- [ ] **Create Split Context Providers (`src/context/AppProvider.jsx`):**
  - Define `AppStateContext` (exposes read-only state: `{ theme, activeTab, activeRoom, evidenceList, filterTag, currentPage, pageSize }`).
  - Define `AppDispatchContext` (exposes `dispatch` function exclusively so action-only consumers like `ThemeToggle` never re-render when data updates).
  - Export custom hooks `useAppState()` and `useAppDispatch()` with null-context boundary checks.
- [ ] **Implement Pure Reducer (`appReducer(state, action)`):**
  - Ensure `appReducer` is strictly pure (zero side effects, zero API calls, zero DOM mutations inside the reducer).
  - Handle core actions (`TOGGLE_THEME`, `SET_TAB`, `SET_ROOM`, `SET_FILTER`, `SET_PAGE`, `APPEND_MESSAGE`, `UPDATE_ENDORSEMENT`).
- [ ] **Fix Legacy React 3 & React 6 Bugs:**
  - Replace all invalid `class=` JSX attributes with `className=`.
  - Fix inverted `dataset.theme` click mutation logic by synchronizing `document.documentElement.dataset.theme = state.theme` inside a clean `useEffect(..., [state.theme])` inside `AppProvider`.
- [ ] **Acceptance Criteria:**
  - React DevTools Profiler confirms that updating `evidenceList` or `currentPage` triggers **0 re-renders** on components consuming only `AppDispatchContext`.

---

### Exercise 0.2: Zero-Effect Derived Pagination & Container Queries
**Objective:** Apply Lab 4's Zero-`useEffect` rule to refactor legacy React 8 (Pagination) and React 7 (Responsive Layout) into a modern, fluid grid component.

#### Subtasks & Implementation Checklist
- [ ] **Refactor Pagination Logic (`src/components/EvidenceGrid.jsx`):**
  - Fix legacy `useState("")` array initialization bug by strictly initializing collection states as arrays (`[]`).
  - Delete any secondary `useEffect` hooks that slice arrays into a separate `paginatedItems` state.
  - Compute `filtered`, `totalPages = Math.ceil(filtered.length / pageSize) || 1`, `startIdx = (page - 1) * pageSize`, and `visibleItems` purely during the render pass (wrapped in `useMemo` where appropriate).
  - Enforce stable React list keys using database IDs (`key={clip._id}`), eliminating array index keys.
  - Attach `AbortController` cleanup for any asynchronous data-fetching lifecycles on unmount.
- [ ] **Modernize Responsive Layout & Accessibility (`src/styles/EvidenceGrid.css`):**
  - Eliminate rigid fixed-pixel containers (e.g., `800px` wrappers).
  - Implement fluid viewport height (`100dvh`) and modern CSS `@container` queries (`container-type: inline-size`) to adapt card columns dynamically based on parent container width.
  - Enforce WCAG 2.2 AA touch target minimums (`min-width: 44px; min-height: 44px`) on all pagination and filter controls.
- [ ] **Acceptance Criteria:**
  - Zero `useEffect` hooks used for pagination slicing or filtering.
  - Zero React console key warnings; layout adapts smoothly without horizontal overflow down to 320px width.

---

## Block 2: High-Frame-Rate Media Reels & Atomic Concurrency Backend

### Exercise 1.1: 60fps Vertical Reels & `IntersectionObserver`
**Objective:** Upgrade Lab 4's `SwipeDeck` into a 60fps short-video vertical reels experience without deprecated third-party dependencies.

#### Subtasks & Implementation Checklist
- [ ] **Configure 60fps CSS Scroll-Snap Viewport (`src/styles/Reels.css`):**
  - Build a `100dvh` feed container with `scroll-snap-type: y mandatory` and `overflow-y: scroll`.
  - Style `<video>` elements with `object-fit: cover`, `width: 100%`, and `height: 100%` to guarantee Zero Cumulative Layout Shift (`CLS: 0`).
- [ ] **Implement `IntersectionObserver` Auto-Play Lifecycle (`src/components/ReelCard.jsx`):**
  - Attach an `IntersectionObserver` with `{ threshold: 0.75 }` to `containerRef`.
  - When `entry.isIntersecting` is `true`, call `videoRef.current?.play().catch(() => setMuted(true))` to gracefully handle browser unmuted autoplay restrictions.
  - When `entry.isIntersecting` is `false`, immediately call `videoRef.current?.pause()` to release hardware video decoders.
  - Return `() => observer.disconnect()` in the `useEffect` cleanup function.
- [ ] **Purge Legacy UI Libraries & Implement Accessible Telemetry Ticker:**
  - Remove deprecated `react-ticker` and Material-UI v4 (`@material-ui/core`).
  - Build a GPU-accelerated telemetry marquee using pure CSS `@keyframes marquee` with `transform: translate3d(...)`.
  - Add `@media (prefers-reduced-motion: reduce)` to disable ticker animations for motion-sensitive users.
  - Implement semantic `<button aria-pressed={isPlaying} aria-label="Toggle reel playback">` controls (`>= 44x44px`).
- [ ] **Acceptance Criteria:**
  - Rapid vertical scrolling pauses off-screen videos immediately; only the visible reel (`>= 75%` in viewport) plays.

---

### Exercise 1.2: Express 5 & Mongoose 8 Atomic `$inc` Counter
**Objective:** Upgrade Lab 4's REST API to Express 5 and Mongoose 8, eliminating legacy callback crashes and race conditions on endorsement counters.

#### Subtasks & Implementation Checklist
- [ ] **Normalize Mongoose 8 Schema (`server/models/EvidenceReel.js`):**
  - Migrate legacy `likes: String` field to a strictly validated numeric counter: `endorsements: { type: Number, default: 0, min: 0 }`.
  - Include telemetry fields (`fps: { type: Number, required: true, default: 60 }`, `verticalRecoilDeg: { type: Number, required: true }`).
  - Enable `{ timestamps: true }` and define compound index `{ createdAt: -1, endorsements: -1 }`.
  - Purge deprecated Mongoose connection flags (`useNewUrlParser`, `useUnifiedTopology`).
- [ ] **Implement Atomic `$inc` Endpoint (`server/routes/reels.js`):**
  - Create `PATCH /api/v2/reels/:id/endorse` using Express 5 native `async/await` promise rejection handling (no legacy Mongoose error-first callbacks).
  - Execute atomic database update via `EvidenceReel.findByIdAndUpdate(req.params.id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true })`.
  - Forbidden anti-pattern: Never perform read-modify-write (`findById` -> `doc.endorsements++` -> `doc.save()`).
  - Return HTTP `404` if the document ID does not exist.
- [ ] **Acceptance Criteria:**
  - Concurrent stress tests (e.g., 50 simultaneous `PATCH` requests) increment `endorsements` by exactly `50` with zero lost updates.

---

## Block 3: Leak-Free Real-Time Sync & Token-Verified Streams

### Exercise 2.1: Killing the WebSocket Leak & Firebase v10+ Modular Migration
**Objective:** Replace Lab 4's pull-based `fetch()` polling with a leak-free Pusher WebSocket hook and migrate legacy Firebase v8 namespaces to Firebase v10+ Modular SDK.

#### Subtasks & Implementation Checklist
- [ ] **Build Leak-Free Real-Time Room Hook (`src/hooks/useRealtimeRoom.js`):**
  - Initialize `Pusher` using environment variables `import.meta.env.VITE_PUSHER_KEY` and `import.meta.env.VITE_PUSHER_CLUSTER`.
  - Subscribe to `room-${roomId}` and bind event listeners that dispatch actions (`dispatch({ type: 'APPEND_MESSAGE', payload: data })`).
  - **Critical Guardrail:** Restrict the `useEffect` dependency array strictly to `[roomId, dispatch]`. Never include `[messages]` in the dependency array.
  - Implement full teardown in the cleanup return: `channel.unbind_all()`, `pusher.unsubscribe(...)`, and `pusher.disconnect()`.
- [ ] **Migrate to Firebase v10+ Modular SDK (`src/lib/firebase.js`):**
  - Purge all legacy Firebase v8 namespaced code (`firebase.initializeApp()`, `firebase.auth()`).
  - Use tree-shakable modular imports (`initializeApp` from `'firebase/app'`; `getAuth`, `GoogleAuthProvider`, `signInWithPopup` from `'firebase/auth'`).
  - Source all Firebase configuration keys exclusively from `import.meta.env.VITE_FIREBASE_*`.
- [ ] **Acceptance Criteria:**
  - Sending and receiving 20+ messages in a room keeps the WebSocket connection count at **1** without disconnect/reconnect cycles.

---

### Exercise 2.2: MongoDB Change Streams & Token-Verified API
**Objective:** Implement server-side real-time database event broadcasting via MongoDB Change Streams protected by Firebase Admin token verification.

#### Subtasks & Implementation Checklist
- [ ] **Normalize Message Schema (`server/models/Message.js`):**
  - Define required fields: `roomId`, `senderUid`, `senderName`, `role`, `text`, and `{ timestamps: true }`.
- [ ] **Implement Firebase Token Verification Middleware (`server/middleware/verifyFirebaseToken.js`):**
  - Extract the `Authorization: Bearer <token>` header.
  - Verify the ID token using `admin.auth().verifyIdToken(token)` and attach decoded user claims to `req.user`.
  - Reject missing or invalid tokens with HTTP `401 Unauthorized` prior to database writes.
- [ ] **Configure MongoDB Change Stream Pipeline (`server/changeStream.js`):**
  - Watch the `Message` collection (`Message.watch([{ $match: { operationType: 'insert' } }], { fullDocument: 'updateLookup' })`).
  - On `change` events, broadcast payload (`_id: doc._id.toString()`, `text`, `senderName`, `createdAt`) via `pusher.trigger(\`room-${doc.roomId}\`, 'chat-message', ...)`.
  - Attach a `changeStream.on('error', ...)` handler with automatic stream reconnection logic.
- [ ] **Acceptance Criteria:**
  - Unauthenticated `POST` requests return `401`; authenticated inserts automatically broadcast to subscribed room clients via Change Streams.

---

## Block 4: Agentic Web (W3C WebMCP) & Governance

### Exercise 3.1: Exposing Read-Only React Tools via `navigator.modelContext`
**Objective:** Bridge Lab 4's human-centric WCAG accessibility to Lab 5's Agentic Web standard by exposing structured read-only tools to browser AI agents.

#### Subtasks & Implementation Checklist
- [ ] **Create WebMCP Evidence Hook (`src/hooks/useEvidenceMcp.js`):**
  - Guard tool registration with feature detection: `if (!('modelContext' in navigator)) return;`.
  - Register the `searchEvidenceClips` tool via `navigator.modelContext.registerTool({...})` with:
    - `name`: `'searchEvidenceClips'`
    - `description`: `'Query FPS telemetry and handcam clips by player'`
    - `parameters`: JSON schema defining `{ type: 'object', properties: { player: { type: 'string' } } }`
    - `readOnlyHint`: `true`
    - `execute`: Async handler returning filtered telemetry clips.
  - Unregister the tool cleanly on component unmount via `return () => navigator.modelContext.unregisterTool('searchEvidenceClips')`.
- [ ] **Acceptance Criteria:**
  - Browser AI copilot discovers `searchEvidenceClips` when mounted and cleanly removes it when unmounted (zero ghost tools).

---

### Exercise 3.2: Human-in-the-Loop Consent, `llms.txt` & React 9 Polish
**Objective:** Enforce strict security boundaries against prompt injection on mutating agent tools, publish agent discovery metadata, and replace deprecated React 9 packages.

#### Subtasks & Implementation Checklist
- [ ] **Implement Human-in-the-Loop Mutating Tool (`src/hooks/useWebMcpChatTools.js`):**
  - Register `sendSupportMessage` with `readOnlyHint: false` and strict input validation.
  - Inside `execute`, enforce explicit user consent by awaiting `client.requestUserInteraction(...)` (or `navigator.modelContext.requestUserInteraction(...)`) before calling the backend chat API.
  - Throw an explicit cancellation error if the user rejects the confirmation prompt; unregister the tool on unmount.
- [ ] **Deploy Machine-Readable Agent Directory (`public/llms.txt`):**
  - Create `/public/llms.txt` documenting verified API endpoints (`GET /api/v2/reels`, `GET /api/v2/reels/:id/telemetry`), rate limits (`100 req/min`), and mutation consent policies.
- [ ] **Modernize UI Packages & WCAG 2.2 AA Polish:**
  - Purge deprecated `styled-components` and `phosphor-react`; migrate to Tailwind CSS / CSS Modules and `lucide-react`.
  - Ensure live chat message containers include `aria-live="polite"` and meet WCAG 2.2 AA contrast (`>= 4.5:1`) and touch target (`>= 44x44px`) standards.
- [ ] **Acceptance Criteria:**
  - Autonomous agent attempts to invoke `sendSupportMessage` halt immediately until a human user approves the modal prompt; `/llms.txt` is publicly accessible at root.