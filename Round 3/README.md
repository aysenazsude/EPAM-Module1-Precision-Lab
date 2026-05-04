# Round 3 — User Authentication System (Production-Ready)

> A production-hardened full-stack authentication system with account lockout, structured error codes, and a dedicated service layer — built with React/TypeScript, Node.js/Express, and PostgreSQL.

---

## What Has Been Done

Based on the actual source files in `backend/src/` and `frontend/src/`:

**Backend (`authService.ts`, `authController.ts`, `rateLimiter.ts`, `jwt.ts`):**
- Email-based **registration** and **login**
- Passwords hashed with **bcrypt** (native, not bcryptjs), cost factor **12**
- **JWT tokens** with **24-hour expiry** (`SESSION_EXPIRY_SECONDS = 24 * 60 * 60`)
- **Password strength enforced** in `authService.ts` via regex (`/^(?=.*[A-Z])(?=.*\d).{8,}$/`):
  - Minimum 8 characters, at least 1 uppercase letter, at least 1 number
- **Account lockout**: after `MAX_FAILED_ATTEMPTS = 5` failed logins, `is_locked = true` and `locked_until = NOW() + 1 hour` is set in the DB; subsequent logins return `ACCOUNT_LOCKED`; lock resets automatically after the hour expires or on successful password reset
- **Password reset** (single `POST /api/auth/reset-password` endpoint handles both steps):
  - Step 1 (email only): generates a UUID token, stores it in `password_reset_tokens` table with a 1-hour expiry, sends reset email
  - Step 2 (token + newPassword): validates token not used, not expired → updates hash, marks token used, resets lockout state
- **Email enumeration protection** on both reset and login:
  - `requestPasswordReset` returns silently (no error) if email is not found
  - `loginUser` always returns `INVALID_CREDENTIALS` — same message whether email doesn't exist or password is wrong
- **Dedicated service layer**: all business logic in `authService.ts` (`registerUser`, `loginUser`, `requestPasswordReset`, `confirmPasswordReset`); controllers only handle HTTP concerns
- **Structured error responses** with error codes: `{ success, error: { code, message } }` or `{ success, data }`
- **Rate limiting**: 5 requests per 1-hour window on all auth routes (`authRateLimiter` in `rateLimiter.ts`), returns `RATE_LIMIT_EXCEEDED`
- Email normalized to lowercase + trimmed on all queries
- `TOKEN_USED` error returned if a reset token is submitted twice

**Frontend (`LoginForm.tsx`, `RegisterForm.tsx`, `ResetPasswordForm.tsx`, `authService.ts`):**
- React SPA with component-based auth forms
- CSS Modules (`Auth.module.css`) for scoped styling
- Calls backend via a typed `authService.ts`

---

## Missing Pieces

- **No refresh token rotation** — JWT is short-lived (24h) but there is no refresh token; users must log in again after expiry
- **No multi-factor authentication** (MFA / 2FA)
- **No OAuth / social login** (Google, GitHub, etc.)
- **No audit logging** for security events (failed logins, lockouts, password resets)
- **No automated migration tooling** — schema applied manually via `database/schema.sql`
- **No `GET /me` endpoint** — there is no protected route to fetch the current user's info from a JWT

---

## Solutions Added from Previous Round (Round 2)

| Round 2 Problem | Round 3 Solution |
|---|---|
| No account lockout — failed attempts not tracked | `failed_attempts` column tracked in DB; `is_locked` + `locked_until` set after 5 failures |
| Rate limiting was per-IP only, not per-account | Rate limiter combined with per-account lockout in DB |
| `forgotPassword` was a separate endpoint | Single `POST /api/auth/reset-password` handles both request (email) and confirm (token + newPassword) |
| Unstructured errors: `{ message: "..." }` | Structured: `{ success, error: { code, message } }` with typed error codes |
| Business logic in controllers | Dedicated `authService.ts` — controllers only parse request / send response |
| Used `bcryptjs` (pure JS) | Switched to native `bcrypt` package |
| JWT expiry was configurable (default `7d`) | JWT expiry fixed at `24h` (`SESSION_EXPIRY_SECONDS` constant) |
| Password reset token stored as a column on `users` | Separate `password_reset_tokens` table with `used` flag; prevents token reuse |
| No `TOKEN_USED` protection | Used tokens are flagged and rejected with `TOKEN_USED` error |

---

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React, TypeScript, Vite, CSS Modules |
| Backend    | Node.js, Express, TypeScript |
| Database   | PostgreSQL |
| Auth       | bcrypt (native, cost factor 12), JWT via `jsonwebtoken` (24h) |
| Email      | Nodemailer |
| Rate Limit | express-rate-limit (5 req / 1 hr) |

---

## Project Structure

```
Round 3/
├── backend/
│   ├── src/
│   │   ├── app.ts                    # Express app setup
│   │   ├── server.ts                 # Entry point
│   │   ├── config/
│   │   │   └── database.ts           # PostgreSQL connection pool
│   │   ├── types/
│   │   │   └── auth.ts               # Shared interfaces: User, JwtPayload, ApiResponse, AuthTokenData
│   │   ├── middleware/
│   │   │   ├── auth.ts               # JWT verification middleware
│   │   │   └── rateLimiter.ts        # 5 req/hr limiter returning RATE_LIMIT_EXCEEDED
│   │   ├── routes/
│   │   │   └── auth.ts               # /register, /login, /reset-password
│   │   ├── controllers/
│   │   │   └── authController.ts     # HTTP layer only; delegates to authService
│   │   ├── services/
│   │   │   └── authService.ts        # registerUser, loginUser, requestPasswordReset, confirmPasswordReset
│   │   └── utils/
│   │       ├── jwt.ts                # generateToken / verifyToken (24h expiry)
│   │       └── email.ts              # sendPasswordResetEmail via Nodemailer
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── main.tsx
│   │   ├── types/
│   │   │   └── auth.ts
│   │   ├── services/
│   │   │   └── authService.ts        # API calls to backend
│   │   └── components/auth/
│   │       ├── LoginForm.tsx
│   │       ├── RegisterForm.tsx
│   │       ├── ResetPasswordForm.tsx
│   │       └── Auth.module.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── database/
    └── schema.sql                    # users + password_reset_tokens table definitions
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL

### 1. Database

```bash
createdb auth_db
psql auth_db -f database/schema.sql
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

## API Endpoints

| Method | Path                       | Auth Required | Description |
|--------|----------------------------|---------------|-------------|
| POST   | `/api/auth/register`       | No            | Register; returns `{ token, expiresIn }` |
| POST   | `/api/auth/login`          | No            | Login; returns `{ token, expiresIn }` |
| POST   | `/api/auth/reset-password` | No            | Step 1: `{ email }` → sends reset email. Step 2: `{ token, newPassword }` → resets password |

---

## API Response Shape

```json
{ "success": true, "data": { "token": "...", "expiresIn": 86400 } }
```

```json
{ "success": false, "error": { "code": "ACCOUNT_LOCKED", "message": "Too many attempts. Try again in 1 hour." } }
```

---

## Error Codes

| Code | HTTP | When |
|---|---|---|
| `MISSING_FIELDS` | 400 | Required fields not provided |
| `INVALID_EMAIL` | 400 | Email fails regex validation |
| `WEAK_PASSWORD` | 400 | Password fails strength regex |
| `EMAIL_EXISTS` | 409 | Email already registered |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password (same message for both) |
| `ACCOUNT_LOCKED` | 429 | 5+ failed attempts within 1 hour |
| `INVALID_TOKEN` | 400 | Reset token not found in DB |
| `TOKEN_USED` | 400 | Reset token already consumed |
| `TOKEN_EXPIRED` | 400 | Reset token past its 1-hour expiry |
| `RATE_LIMIT_EXCEEDED` | 429 | IP exceeded 5 requests per hour |
| `SERVER_ERROR` | 500 | Unexpected server error |

---

## License

MIT License
