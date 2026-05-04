# Round 2 — User Authentication System (React + Node.js/Express + PostgreSQL)

> A full-stack authentication system with a React/TypeScript frontend and a Node.js/Express REST API backed by PostgreSQL.

---

## What Has Been Done

Based on the actual source files in `backend/src/` and `frontend/src/`:

**Backend (`auth.controller.ts`, `auth.routes.ts`, `bcrypt.ts`, `jwt.ts`):**
- Email-based **registration** and **login** (no username field)
- Passwords hashed with **bcryptjs**, cost factor **12**
- **JWT tokens** issued on registration and login — expiry configurable via `JWT_EXPIRES_IN` env var (defaults to `7d`)
- **Password strength enforced** server-side via `express-validator`:
  - Minimum 8 characters
  - At least 1 uppercase letter
  - At least 1 number
- **Password reset via email** (Nodemailer): `POST /api/auth/forgot-password` generates a secure random token stored in the DB with a 1-hour expiry; `POST /api/auth/reset-password` validates the token and updates the hash
- **Email enumeration protection** on `forgotPassword` — always returns 200 regardless of whether the email exists
- **Rate limiting** on all auth endpoints: 10 requests per 15-minute window (`express-rate-limit`)
- Correct **HTTP status codes**: 201 (register), 200 (login), 401 (bad credentials), 409 (email exists), 400 (validation), 500 (server error)
- **`GET /api/auth/me`** protected endpoint to validate JWT and return current user info
- Email normalized to lowercase on all queries

**Frontend (`LoginPage.tsx`, `RegisterPage.tsx`, `AuthContext.tsx`, `PrivateRoute.tsx`):**
- React SPA with React Router v7
- **Client-side validation** with live password rule indicators on registration
- JWT stored in `localStorage`, auto-attached to all API requests via Axios
- Token validated on page refresh via `GET /api/auth/me`
- `PrivateRoute` component redirects unauthenticated users to `/login`
- All HTML `<form>` elements use `method="post"`
- Accessible forms: `aria-describedby`, `role="alert"`, `role="status"`, semantic labels

---

## Missing Pieces

- **No account lockout** — failed login attempts are not tracked; rate limiting is per-IP only and does not lock individual accounts
- **Unstructured error responses** — errors return `{ message: "..." }` with no error codes; clients must check HTTP status codes
- **No service layer** — all business logic lives directly in `auth.controller.ts`
- **No database migration tooling** — the `users` table schema must be applied manually

---

## Solutions Added from Previous Round (Round 1)

| Round 1 Problem | Round 2 Solution |
|---|---|
| Session-based auth only | JWT issued on login/register, verified on every protected request |
| No password reset | `POST /api/auth/forgot-password` + `POST /api/auth/reset-password` with emailed token |
| No RESTful API / no JSON | Full REST API with JSON responses and correct HTTP status codes |
| No frontend-backend separation | React SPA frontend, Express REST API backend |
| Password min only 6 chars, no strength rules | Server-side enforcement: min 8 chars, 1 uppercase, 1 number |
| No rate limiting | `express-rate-limit`: 10 requests per 15 minutes on all auth routes |
| Routes returned 200 even on error | Correct 201/200/400/401/409/500 status codes from all endpoints |
| bcrypt used but cost factor unspecified | bcryptjs with explicit cost factor 12 |

---

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 19, TypeScript, Vite, React Router v7, Axios |
| Backend    | Node.js, Express, TypeScript |
| Database   | PostgreSQL |
| Auth       | bcryptjs (cost factor 12), JWT via `jsonwebtoken` |
| Email      | Nodemailer |
| Validation | express-validator (server-side), custom inline validation (client-side) |
| Rate Limit | express-rate-limit (10 req / 15 min) |

---

## Project Structure

```
Round 2/
├── backend/
│   ├── src/
│   │   ├── app.ts                    # Express app: CORS, JSON middleware, routes
│   │   ├── index.ts                  # Server entry point
│   │   ├── controllers/
│   │   │   └── auth.controller.ts    # register, login, forgotPassword, resetPassword, getMe
│   │   ├── routes/
│   │   │   └── auth.routes.ts        # Route definitions + validators + rate limiter
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts    # JWT verification middleware
│   │   │   └── validate.middleware.ts
│   │   ├── models/
│   │   │   └── user.model.ts
│   │   ├── db/
│   │   │   └── pool.ts               # PostgreSQL connection pool
│   │   └── utils/
│   │       ├── bcrypt.ts             # hashPassword / comparePassword (cost factor 12)
│   │       ├── jwt.ts                # signToken / verifyToken
│   │       └── email.ts              # sendPasswordResetEmail via Nodemailer
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── auth.ts               # Axios client — all auth API calls
    │   ├── types/
    │   │   └── auth.ts               # Shared TS types + validatePassword() helper
    │   ├── context/
    │   │   └── AuthContext.tsx       # Global auth state, login/logout, token validation on refresh
    │   ├── components/
    │   │   └── PrivateRoute.tsx      # Redirects unauthenticated users to /login
    │   ├── pages/
    │   │   ├── LoginPage.tsx         # /login
    │   │   ├── RegisterPage.tsx      # /register
    │   │   ├── ForgotPasswordPage.tsx # /forgot-password
    │   │   ├── ResetPasswordPage.tsx  # /reset-password?token=…
    │   │   └── DashboardPage.tsx     # /dashboard (protected)
    │   ├── App.tsx                   # BrowserRouter + all route definitions
    │   └── App.css
    ├── .env
    ├── package.json
    └── tsconfig.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL

### 1. Database

Create the users table (columns: `id`, `email`, `password_hash`, `reset_token`, `reset_token_expiry`, `created_at`) against your PostgreSQL instance, then run:

```bash
cd backend
npm run migrate
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev            # starts on http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev            # starts on http://localhost:5173
```

---

## Environment Variables

**`backend/.env`**
```env
PORT=4000
DATABASE_URL=postgresql://user:password@localhost:5432/precisionlab
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your@email.com
SMTP_PASS=yourpassword
EMAIL_FROM=no-reply@precisionlab.com
FRONTEND_URL=http://localhost:5173
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:4000/api
```

---

## API Endpoints

| Method | Path                        | Auth Required | Description |
|--------|-----------------------------|---------------|-------------|
| POST   | `/api/auth/register`        | No            | Register; returns JWT |
| POST   | `/api/auth/login`           | No            | Login; returns JWT |
| GET    | `/api/auth/me`              | Yes (Bearer)  | Return current user from JWT |
| POST   | `/api/auth/forgot-password` | No            | Send password reset email (always 200) |
| POST   | `/api/auth/reset-password`  | No            | Reset password using emailed token |

---

## License

MIT License
