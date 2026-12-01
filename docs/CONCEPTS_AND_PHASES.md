# CollabSphere — Concepts, Technologies & Phase-by-Phase Guide

This document explains every core concept, technology, and architectural decision used in **CollabSphere**, organized by technology stack and the 8 development phases. It is designed both as a developer reference and as a study/presentation guide for concept walkthroughs.

---

## Part 1: Technologies Used & Why

### 1. Frontend Technologies

| Technology | What It Is | Why We Use It in CollabSphere |
| --- | --- | --- |
| **React.js (v19)** | Component-based UI library | Lets us build reusable UI pieces (`Navbar`, `ProjectCard`, `ProtectedRoute`) and manage dynamic state cleanly. |
| **Vite** | Modern frontend build tool & dev server | Provides near-instant Hot Module Replacement (HMR) during development and fast, optimized production bundles. |
| **React Router (`react-router-dom`)** | Client-side routing library | Enables multi-page navigation (`/dashboard`, `/projects/:id`, `/public/project/:token`) without full browser reloads. |
| **Tailwind CSS (v4)** | Utility-first CSS framework | Speeds up responsive UI styling directly in JSX without maintaining large custom CSS files. |
| **Axios** | Promise-based HTTP client | Simplifies REST API calls to the Express backend, supports base URLs, `withCredentials`, and request/response interceptors. |

### 2. Backend Technologies

| Technology | What It Is | Why We Use It in CollabSphere |
| --- | --- | --- |
| **Node.js** | JavaScript runtime outside the browser | Allows using JavaScript across both frontend and backend (MERN stack). |
| **Express.js** | Minimalist web framework for Node.js | Handles REST API routing, JSON parsing, CORS, and centralized error middleware. |
| **Mongoose** | MongoDB Object Data Modeling (ODM) library | Enforces schemas, data validation, relationships (`ObjectId` refs), and timestamps on MongoDB collections. |
| **bcrypt** | Password hashing library | Converts plaintext passwords into salted one-way hashes before storing them in MongoDB. |
| **jsonwebtoken (JWT)** | Compact, signed token standard | Authenticates users statelessly after login and protects private API routes. |
| **Multer** | Express middleware for `multipart/form-data` | Parses uploaded code/image files from HTTP requests before validating and sending them to Cloudinary. |
| **dotenv** | Environment variable loader | Keeps secrets (`MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, Cloudinary keys) out of source control. |
| **CORS** | Cross-Origin Resource Sharing middleware | Allows the React frontend (`localhost:5173` / Vercel) to securely communicate with the Express backend (`localhost:5000` / Render). |

### 3. Database, Storage & AI

| Technology | What It Is | Why We Use It in CollabSphere |
| --- | --- | --- |
| **MongoDB Atlas** | Managed cloud NoSQL document database | Stores flexible JSON-like documents for Users, Projects, Notes, Files, and Activities. |
| **Cloudinary** | Cloud media & file storage service | Persists uploaded files outside Render's ephemeral filesystem and serves them via secure URLs. |
| **Google Gemini API** | Generative AI model API | Powers code explanation, Markdown note improvement, technical doc generation, and `README.md` creation—called strictly from the backend so the API key stays secret. |

---

## Part 2: Core Engineering Concepts

### 1. RESTful API Design
- Resources are modeled as nouns (`/projects`, `/notes`, `/files`).
- Standard HTTP methods map to CRUD operations: `POST` (Create), `GET` (Read), `PUT` (Update), `DELETE` (Delete).
- Every endpoint returns a consistent JSON envelope (`{ success, message, data }`) and proper HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `413`, `429`, `500`).

### 2. Authentication vs. Authorization
- **Authentication ("Who are you?"):** Verifies identity using email + bcrypt-hashed password, issuing a signed JWT.
- **Authorization ("What can you do?"):** Checks project membership and roles (`Owner` vs `Member` vs `Public Visitor`) before allowing reads, edits, member invites, or deletions.

### 3. Password Hashing with bcrypt
- Passwords are never stored in plaintext.
- `bcrypt` applies a cryptographic **salt** and **cost factor** so even identical passwords produce different hashes and resist brute-force attacks.

### 4. Centralized Error Handling
- Instead of repeating `try/catch` error responses in every route, errors are forwarded to a single Express `errorHandler` middleware (`server/middleware/errorMiddleware.js`), ensuring uniform JSON responses and preventing stack trace leaks in production.

### 5. Role-Based & Token-Based Access Control
- **Owner:** Full control (update/delete project, add/remove members, toggle public sharing).
- **Member:** Can view project details, create/edit/delete notes, upload files, and use AI tools.
- **Public Sharing (`shareToken`):** Generates a random unguessable token so read-only project info can be viewed without login when `isPublic: true`, while hiding private member emails and internal activity logs.

### 6. Server-Side AI Proxy Pattern
- Calling Gemini directly from React would expose `GEMINI_API_KEY` in the browser bundle.
- Instead, React calls `/api/gemini/*` on Express, which validates the user, builds structured prompts, handles rate limits/timeouts, and forwards only the result.

### 7. Activity Logging & Aggregation Pipelines
- Actions (`NOTE_CREATED`, `FILE_UPLOADED`, etc.) are recorded in the `Activities` collection.
- MongoDB Aggregation Pipelines (`$match`, `$group`, `$lookup`) compute per-member contribution summaries efficiently on the database side.

---

## Part 3: Phase-by-Phase Breakdown

### Phase 1 — Project Setup (Foundation)
- **Goal:** Establish the monorepo structure (`client/`, `server/`, `docs/`), environment templates (`.env.example`), `.gitignore`, and a working health-check connection between React and Express.
- **Key Concepts:** Monorepo organization, ESM (`"type": "module"`), CORS configuration, Express middleware pipeline, Vite dev server, Axios client setup.
- **Deliverable:** `GET /api/health` returns `{ success: true }` and the React UI displays `API Online`.

### Phase 2 — Authentication
- **Goal:** Secure user registration, login, logout, and protected routes.
- **Key Concepts:** Mongoose `User` schema, `bcrypt` hashing, JWT signing & verification (`authMiddleware`), React `AuthContext`, `ProtectedRoute` wrapper.
- **Deliverable:** Unauthenticated users are blocked from private endpoints (`401 Unauthorized`) and redirected to `/login` on the frontend.

### Phase 3 — Project Management & Collaboration
- **Goal:** Full CRUD for projects and team member management.
- **Key Concepts:** Mongoose references (`ObjectId`), embedded subdocuments (`members: [{ user, role }]`), ownership & membership authorization checks.
- **Deliverable:** Owners can create/edit/delete projects and invite registered users by email.

### Phase 4 — Markdown Notes Management
- **Goal:** Project-scoped technical notes with Markdown editing and live preview.
- **Key Concepts:** One-to-many relationships (`Note.project`), safe Markdown rendering (preventing stored XSS), CRUD endpoints (`/projects/:id/notes`, `/notes/:id`).
- **Deliverable:** Project members can write, edit, preview, and delete Markdown documentation.

### Phase 5 — Gemini AI Integration
- **Goal:** Intelligent developer assistance inside notes and code workflows.
- **Key Concepts:** Prompt engineering (structured prompts for explanation, doc generation, README creation), backend API proxy, loading/error states, rate-limit handling (`429`).
- **Deliverable:** `/api/gemini/explain`, `/improve`, `/docs`, and `/readme` endpoints integrated into the UI.

### Phase 6 — File Upload & Preview
- **Goal:** Upload, store, preview, download, and delete project files.
- **Key Concepts:** `multipart/form-data`, Multer memory/disk handling, file extension & MIME-type allowlisting, size limits (`413`), Cloudinary cloud storage, metadata persistence in MongoDB.
- **Deliverable:** Users can upload `.js`, `.py`, `.md`, `.json`, `.html`, `.css`, and image files with in-app previews.

### Phase 7 — Contribution Analytics & Public Sharing
- **Goal:** Track team activity and enable read-only public project pages.
- **Key Concepts:** Event-driven activity logging, MongoDB aggregation pipelines, cryptographically random `shareToken`, data sanitization for public endpoints.
- **Deliverable:** Dashboard contribution charts/cards and `/public/projects/:token` read-only view.

### Phase 8 — Testing, Security Hardening & Deployment
- **Goal:** Verify all features end-to-end and deploy to production.
- **Key Concepts:** Integration & manual API testing, rate limiting, HTTPS/CORS production config, cloud deployment (Vercel for React, Render for Express, MongoDB Atlas, Cloudinary).
- **Deliverable:** Live production URLs, complete `README.md`, 7+ concept videos, and final project walkthrough.
