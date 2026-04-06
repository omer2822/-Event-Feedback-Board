# Feedback App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-stack feedback collection app with a React + Vite frontend and Express backend, both in TypeScript.

**Architecture:** Two fully independent packages (`client/` and `server/`) with no shared root. Server stores feedback in-memory. Client proxies API requests via Vite.

**Tech Stack:** Node 20+, TypeScript, Vite, React 18, Express, tsx, CSS Modules

---

### Task 1: Scaffold the Express backend

**Files:**
- Create: `server/package.json`
- Create: `server/tsconfig.json`
- Create: `server/src/index.ts`

- [ ] **Step 1: Create `server/package.json`**

```json
{
  "name": "feedback-server",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts"
  },
  "dependencies": {
    "express": "^4.21.0"
  },
  "devDependencies": {
    "@types/express": "^5.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.6.0"
  }
}
```

- [ ] **Step 2: Create `server/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create `server/src/index.ts` with a hello-world endpoint**

```ts
import express from "express";

const app = express();
const PORT = 3001;

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

- [ ] **Step 4: Install dependencies**

Run: `cd server && npm install`

- [ ] **Step 5: Verify server starts**

Run: `cd server && npm run dev`
Expected: "Server running on http://localhost:3001"
Kill the server after verifying.

- [ ] **Step 6: Commit**

```bash
git add server/
git commit -m "scaffold express backend with health endpoint"
```

---

### Task 2: Implement backend feedback endpoints

**Files:**
- Modify: `server/src/index.ts`

- [ ] **Step 1: Add the Feedback type and in-memory store to `server/src/index.ts`**

Add after the imports:

```ts
interface Feedback {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const feedbackStore: Feedback[] = [];
```

- [ ] **Step 2: Add the POST /api/feedback endpoint with validation**

Add after the health endpoint:

```ts
app.post("/api/feedback", (req, res) => {
  const { name, rating, comment } = req.body;
  const errors: string[] = [];

  if (!name || typeof name !== "string" || name.trim() === "") {
    errors.push("name is required");
  }

  if (rating === undefined || rating === null) {
    errors.push("rating is required");
  } else if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("rating must be an integer between 1 and 5");
  }

  if (errors.length > 0) {
    res.status(400).json({ errors });
    return;
  }

  const entry: Feedback = {
    id: crypto.randomUUID(),
    name: name.trim(),
    rating,
    comment: typeof comment === "string" ? comment.trim() : "",
    createdAt: new Date().toISOString(),
  };

  feedbackStore.push(entry);
  res.status(201).json(entry);
});
```

- [ ] **Step 3: Add the GET /api/feedback endpoint**

Add after the POST endpoint:

```ts
app.get("/api/feedback", (_req, res) => {
  const sorted = [...feedbackStore].reverse();
  res.json({ feedback: sorted });
});
```

- [ ] **Step 4: Verify manually**

Start the server: `cd server && npm run dev`

Test POST (valid):
```bash
curl -X POST http://localhost:3001/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","rating":5,"comment":"Great!"}'
```
Expected: 201 with `{ id, name, rating, comment, createdAt }`

Test POST (invalid):
```bash
curl -X POST http://localhost:3001/api/feedback \
  -H "Content-Type: application/json" \
  -d '{"name":"","rating":6}'
```
Expected: 400 with `{ errors: ["name is required", "rating must be an integer between 1 and 5"] }`

Test GET:
```bash
curl http://localhost:3001/api/feedback
```
Expected: 200 with `{ feedback: [...] }`

Kill the server after verifying.

- [ ] **Step 5: Commit**

```bash
git add server/
git commit -m "add POST and GET /api/feedback endpoints with validation"
```

---

### Task 3: Scaffold the Vite + React frontend

**Files:**
- Create: `client/package.json`
- Create: `client/tsconfig.json`
- Create: `client/tsconfig.node.json`
- Create: `client/vite.config.ts`
- Create: `client/index.html`
- Create: `client/src/main.tsx`
- Create: `client/src/App.tsx`
- Create: `client/src/App.module.css`
- Create: `client/src/vite-env.d.ts`

- [ ] **Step 1: Create `client/package.json`**

```json
{
  "name": "feedback-client",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.6.0",
    "vite": "^6.0.0"
  }
}
```

- [ ] **Step 2: Create `client/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create `client/tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create `client/vite.config.ts` with API proxy**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
```

- [ ] **Step 5: Create `client/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Feedback App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Create `client/src/vite-env.d.ts`**

```ts
/// <reference types="vite/client" />
```

- [ ] **Step 7: Create `client/src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 8: Create `client/src/App.tsx` and `client/src/App.module.css`**

`client/src/App.tsx`:
```tsx
import styles from "./App.module.css";

function App() {
  return (
    <div className={styles.container}>
      <h1>Feedback</h1>
    </div>
  );
}

export default App;
```

`client/src/App.module.css`:
```css
.container {
  max-width: 640px;
  margin: 0 auto;
  padding: 2rem 1rem;
  font-family: system-ui, -apple-system, sans-serif;
}
```

- [ ] **Step 9: Install dependencies**

Run: `cd client && npm install`

- [ ] **Step 10: Verify client starts**

Run: `cd client && npm run dev`
Expected: Vite dev server on http://localhost:5173 showing "Feedback" heading.
Kill the dev server after verifying.

- [ ] **Step 11: Commit**

```bash
git add client/
git commit -m "scaffold vite react frontend with api proxy"
```

---

### Task 4: Build FeedbackForm component

**Files:**
- Create: `client/src/components/FeedbackForm.tsx`
- Create: `client/src/components/FeedbackForm.module.css`

- [ ] **Step 1: Create `client/src/components/FeedbackForm.tsx`**

```tsx
import { useState, type FormEvent } from "react";
import styles from "./FeedbackForm.module.css";

interface FeedbackFormProps {
  onSubmitted: () => void;
}

export default function FeedbackForm({ onSubmitted }: FeedbackFormProps) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          rating: rating === "" ? undefined : Number(rating),
          comment,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrors(data.errors ?? ["Something went wrong"]);
        return;
      }

      setName("");
      setRating("");
      setComment("");
      onSubmitted();
    } catch {
      setErrors(["Failed to submit feedback"]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2>Leave Feedback</h2>

      {errors.length > 0 && (
        <ul className={styles.errors}>
          {errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      )}

      <label className={styles.field}>
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <label className={styles.field}>
        Rating
        <select value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value="">Select…</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        Comment
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
        />
      </label>

      <button type="submit" disabled={submitting}>
        {submitting ? "Submitting…" : "Submit"}
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Create `client/src/components/FeedbackForm.module.css`**

```css
.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.form h2 {
  margin: 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-weight: 500;
}

.field input,
.field select,
.field textarea {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
}

.errors {
  margin: 0;
  padding-left: 1.25rem;
  color: #c00;
}

button {
  padding: 0.6rem 1.2rem;
  background: #111;
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  align-self: flex-start;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

- [ ] **Step 3: Commit**

```bash
git add client/src/components/FeedbackForm*
git commit -m "add FeedbackForm component"
```

---

### Task 5: Build FeedbackCard and FeedbackList components

**Files:**
- Create: `client/src/components/FeedbackCard.tsx`
- Create: `client/src/components/FeedbackList.tsx`
- Create: `client/src/components/FeedbackList.module.css`

- [ ] **Step 1: Create `client/src/components/FeedbackCard.tsx`**

```tsx
import styles from "./FeedbackList.module.css";

interface FeedbackCardProps {
  name: string;
  rating: number;
  comment: string;
}

export default function FeedbackCard({ name, rating, comment }: FeedbackCardProps) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <strong>{name}</strong>
        <span>{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>
      </div>
      {comment && <p className={styles.comment}>{comment}</p>}
    </div>
  );
}
```

- [ ] **Step 2: Create `client/src/components/FeedbackList.tsx`**

```tsx
import { useEffect, useState } from "react";
import FeedbackCard from "./FeedbackCard";
import styles from "./FeedbackList.module.css";

interface Feedback {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface FeedbackListProps {
  refreshKey: number;
}

export default function FeedbackList({ refreshKey }: FeedbackListProps) {
  const [items, setItems] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/feedback")
      .then((res) => res.json())
      .then((data) => setItems(data.feedback))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  if (loading) return <p>Loading…</p>;
  if (items.length === 0) return <p>No feedback yet.</p>;

  return (
    <div className={styles.list}>
      {items.map((item) => (
        <FeedbackCard
          key={item.id}
          name={item.name}
          rating={item.rating}
          comment={item.comment}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create `client/src/components/FeedbackList.module.css`**

```css
.list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.card {
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.cardHeader {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.comment {
  margin: 0.5rem 0 0;
  color: #444;
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/components/FeedbackCard.tsx client/src/components/FeedbackList*
git commit -m "add FeedbackCard and FeedbackList components"
```

---

### Task 6: Wire everything together in App

**Files:**
- Modify: `client/src/App.tsx`

- [ ] **Step 1: Update `client/src/App.tsx` to render form and list**

Replace the entire file contents with:

```tsx
import { useState } from "react";
import FeedbackForm from "./components/FeedbackForm";
import FeedbackList from "./components/FeedbackList";
import styles from "./App.module.css";

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleSubmitted() {
    setRefreshKey((k) => k + 1);
  }

  return (
    <div className={styles.container}>
      <h1>Feedback</h1>
      <FeedbackForm onSubmitted={handleSubmitted} />
      <FeedbackList refreshKey={refreshKey} />
    </div>
  );
}

export default App;
```

- [ ] **Step 2: Add `.gitignore` at repo root**

```
node_modules/
dist/
```

- [ ] **Step 3: Full manual verification**

Start both servers in separate terminals:
- Terminal 1: `cd server && npm run dev`
- Terminal 2: `cd client && npm run dev`

Open http://localhost:5173 and verify:
1. Page shows "Feedback" heading, form, and "No feedback yet." message
2. Submit with empty fields → validation errors appear
3. Submit with valid data → form clears, feedback card appears in list
4. Submit another → it appears at the top (newest first)

- [ ] **Step 4: Commit**

```bash
git add .gitignore client/src/App.tsx
git commit -m "wire up App with FeedbackForm and FeedbackList"
```
