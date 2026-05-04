# Precision Lab — User Authentication System

> A progressive, three-round project building a user authentication system from a simple Flask prototype to a production-ready full-stack application. Each round addresses real gaps left by the previous one.

---

## Project Evolution at a Glance

| Round | Stack | Auth Type | Rate Limit | Account Lockout | Structured Errors | Service Layer |
|-------|-------|-----------|------------|-----------------|-------------------|---------------|
| Round 1 | Flask + SQLite | Sessions (cookie) | ❌ | ❌ | ❌ | ❌ |
| Round 2 | React + Node.js + PostgreSQL | JWT (7d) | ✅ 10 req/15 min | ❌ | ❌ | ❌ |
| Round 3 | React + Node.js + PostgreSQL | JWT (24h) | ✅ 5 req/1 hr | ✅ after 5 failures | ✅ with codes | ✅ |

---

## Round 1 — Flask + SQLite (Basic Auth)

**Prompt:** "Create a user authentication system"

**What was built** (from `app.py`, `models.py`, `forms.py`):
- Registration with username + email + password; login by email
- Session-based auth via Flask-Login (`login_user`, `logout_user`, `login_required`)
- "Remember Me" support, flash messages, CSRF protection via Flask-WTF
- Passwords hashed with Flask-Bcrypt; duplicate username/email validation
- Password minimum: 6 characters only — no strength rules beyond that
- Server-rendered Jinja2 templates (no frontend-backend separation)

**What was missing:**
- No password strength rules (no uppercase/number requirement)
- No password reset / forgot-password flow
- No rate limiting or account lockout
- No JWT — sessions only
- No RESTful API (GET+POST in the same route, no JSON responses)
- Routes return 200 even on validation failure (no proper HTTP status codes)

> See [Round 1/README.md](./Round%201/README.md) for full details.

---

## Round 2 — React + Node.js/Express + PostgreSQL (Full-Stack JWT)

**Prompt:** "Create user authentication with email login, password reset via email, React + TypeScript frontend, Node.js/Express backend, PostgreSQL database"

**What was built** (from `auth.controller.ts`, `auth.routes.ts`, `bcrypt.ts`, `jwt.ts`):
- Email-based registration and login; JWT issued on both (configurable expiry, defaults to `7d`)
- bcryptjs with explicit cost factor 12
- Password strength enforced server-side: min 8 chars, 1 uppercase, 1 number
- Password reset via email: separate `POST /forgot-password` (generates token, emails link) + `POST /reset-password` (validates token, updates hash) — both with 1-hour token expiry
- Email enumeration protection on `forgotPassword` — always returns 200 whether email exists or not
- Rate limiting: 10 requests per 15-minute window on all auth routes
- Correct HTTP status codes (201, 200, 401, 409, 400, 500)
- `GET /api/auth/me` protected endpoint
- React SPA with `PrivateRoute`, JWT in `localStorage`, validated on page refresh

**What was missing:**
- No account lockout — failed attempts not tracked per account
- Error responses are unstructured: `{ message: "..." }` with no error codes
- No service layer — all business logic directly in `auth.controller.ts`

**What it fixed from Round 1:**
- Switched from session-based to JWT auth
- Added full password reset flow via email
- Built a RESTful API with JSON responses and proper HTTP status codes
- Separated frontend (React SPA) from backend (Express REST API)
- Enforced real password strength rules (8 chars, uppercase, number)
- Added rate limiting

> See [Round 2/README.md](./Round%202/README.md) for full details.

---

## Round 3 — Production-Ready Auth

**Prompt:** "Create user authentication with: email login, password reset via email, React + TypeScript, Node.js/Express, PostgreSQL, rate limiting, account lockout, and email enumeration protection"

**What was built** (from `authService.ts`, `authController.ts`, `rateLimiter.ts`, `jwt.ts`):
- All features from Round 2, plus:
- **Account lockout**: `failed_attempts` tracked in DB; after 5 failures `is_locked = true`, `locked_until = +1 hour`; auto-resets after expiry or on successful password reset
- **Email enumeration protection** on both login and reset — same `INVALID_CREDENTIALS` message whether email is found or not; reset always returns 200
- **Structured error responses**: `{ success, error: { code, message } }` with typed codes (`ACCOUNT_LOCKED`, `INVALID_CREDENTIALS`, `TOKEN_USED`, etc.)
- **Dedicated service layer** (`authService.ts`): all business logic separated from HTTP controllers
- **Single `/reset-password` endpoint** handling both steps (request by email, confirm by token + newPassword)
- **`TOKEN_USED` protection**: reset tokens stored in a separate `password_reset_tokens` table with a `used` flag
- JWT expiry fixed at **24 hours** (`SESSION_EXPIRY_SECONDS` constant)
- Rate limiter tightened to **5 requests per 1 hour**
- Switched from `bcryptjs` (pure JS) to native `bcrypt` package

**What was missing:**
- No refresh token rotation
- No MFA / 2FA
- No OAuth / social login
- No audit logging for security events
- No `GET /me` endpoint (no protected current-user route)

**What it fixed from Round 2:**
- Per-account lockout in DB (not just per-IP rate limiting)
- Structured error codes instead of plain message strings
- Service layer separating business logic from controllers
- Token reuse prevention with `used` flag on `password_reset_tokens` table
- Consistent enumeration-safe responses on login as well as reset

> See [Round 3/README.md](./Round%203/README.md) for full details.

---

## Full Feature Comparison

| Feature | Round 1 | Round 2 | Round 3 |
|---|---|---|---|
| User registration | ✅ | ✅ | ✅ |
| Login / logout | ✅ | ✅ | ✅ |
| Login by email | ✅ | ✅ | ✅ |
| Session-based auth | ✅ | ❌ | ❌ |
| JWT authentication | ❌ | ✅ (7d) | ✅ (24h) |
| Password hashing (bcrypt) | ✅ | ✅ (cost 12) | ✅ (cost 12) |
| Password strength rules | ❌ (min 6 only) | ✅ (8+upper+num) | ✅ (8+upper+num) |
| Password reset via email | ❌ | ✅ | ✅ |
| Email enumeration protection (reset) | ❌ | ✅ | ✅ |
| Email enumeration protection (login) | ❌ | ✅ (same message) | ✅ (same message) |
| Rate limiting | ❌ | ✅ (10/15 min) | ✅ (5/1 hr) |
| Account lockout | ❌ | ❌ | ✅ (5 failures / 1 hr) |
| Structured error codes | ❌ | ❌ | ✅ |
| Service layer | ❌ | ❌ | ✅ |
| Proper HTTP status codes | ❌ | ✅ | ✅ |
| Frontend-backend separation | ❌ | ✅ | ✅ |
| Token reuse prevention | ❌ | ❌ | ✅ (used flag) |

---

## Folder Structure

```
Precision Lab/
├── Round 1/    # Flask + SQLite — server-rendered, session auth
├── Round 2/    # React + Node.js/Express + PostgreSQL — full-stack JWT auth
├── Round 3/    # React + Node.js/Express + PostgreSQL — production-ready
└── README.md   # This file
```

---

## License

MIT License
