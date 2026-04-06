# Feedback App — Design Spec

## Overview

Full-stack feedback collection app. React + Vite frontend, Express backend. TypeScript throughout. In-memory storage. No database.

## Architecture

Fully separate packages — no shared root. Each side has its own `package.json` and `tsconfig.json`.

```
mock1/
├── client/                  # Vite + React + TypeScript (port 5173)
│   ├── src/
│   │   ├── components/
│   │   │   ├── FeedbackForm.tsx
│   │   │   ├── FeedbackForm.module.css
│   │   │   ├── FeedbackList.tsx
│   │   │   ├── FeedbackList.module.css
│   │   │   └── FeedbackCard.tsx
│   │   ├── App.tsx
│   │   ├── App.module.css
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
```

- Client: Vite dev server on port 5173, proxies `/api` to `localhost:3001`
- Server: Express on port 3001, run via `tsx` in dev
- Start each independently

## Backend

### Data Model

```ts
interface Feedback {
  id: string;        // crypto.randomUUID()
  name: string;
  rating: number;    // 1-5
  comment: string;   // defaults to "" if omitted
  createdAt: string; // ISO timestamp
}
```

Storage: in-memory `Feedback[]` array.

### Endpoints

**POST /api/feedback**
- Body: `{ name: string, rating: number, comment?: string }`
- Validation: `name` required (non-empty string), `rating` required (integer 1-5), `comment` optional
- 400 `{ errors: string[] }` on validation failure
- 201 with created `Feedback` on success

**GET /api/feedback**
- Returns `{ feedback: Feedback[] }`, newest first

### Middleware
- `express.json()` only
- No CORS needed (Vite proxy handles it)

## Frontend

### FeedbackForm
- Controlled inputs: name (text), rating (select 1-5), comment (textarea)
- On submit: POST to `/api/feedback`
- On success: clear form
- On validation error: display `errors[]` from API response

### FeedbackList
- Fetches GET `/api/feedback` on mount
- Renders each entry as a card (FeedbackCard) showing name, rating, comment
- Re-fetches when parent signals new submission

### FeedbackCard
- Presentational component displaying a single feedback entry

### App
- Renders FeedbackForm and FeedbackList
- Manages refresh: passes a callback/trigger so FeedbackList re-fetches after FeedbackForm submits

### Styling
- CSS Modules, plain CSS, no framework
- Card-based layout for feedback entries

## Tech Stack

- Node 20+
- TypeScript (both sides)
- Vite + React 18 (client)
- Express (server)
- tsx (server dev runner)

## Non-Goals

- No database / persistence
- No authentication
- No production build pipeline
- No testing (unless requested later)
- No deployment config
