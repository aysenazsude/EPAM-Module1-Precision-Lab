# Precision Lab — User Authentication System Round 2 

A full-stack user authentication implementation built with **React + TypeScript** (frontend) and **Node.js / Express + PostgreSQL** (backend).

---
## Prompt

Create user authentication with:

Requirements:

Email-based login (not username)
Password: min 8 chars, 1 uppercase, 1 number
Password reset via email
Tech Stack:

React + TypeScript frontend
Node.js/Express backend
PostgreSQL database
Success Criteria:

User can register, login, reset password
Passwords hashed with bcrypt
Return JWT tokens
Ensure all Frontend HTML forms use the correct method



## Missing Critical Pieces:

Security details handled which are not in Round 1;

Library: bcryptjs (pure-JS bcrypt, no native bindings needed)
Cost factor: 12 — considered strong for production (takes ~250ms per hash, making brute-force very slow)
Salt: bcrypt auto-generates a unique salt per hash — no two hashes are the same even for the same password
Login protection: Uses bcrypt.compare() which runs in constant time, preventing timing attacks
Email enumeration: forgotPassword always returns the same response whether the email exists or not — an attacker can't probe which emails are registered







## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Authentication Flow](#authentication-flow)
- [Password Rules](#password-rules)
- [Environment Variables](#environment-variables)
- [Running the App](#running-the-app)
- [API Endpoints](#api-endpoints)

---

## Overview

This project implements a complete, production-ready authentication system covering:

- User **registration** with email + password
- Email-based **login** returning a JWT
- **Forgot password** — sends a reset link via email
- **Password reset** — validates a one-time token and sets a new password
- **Protected routes** — unauthenticated users are redirected to `/login`
- **JWT persistence** — token stored in `localStorage`, auto-attached to all API requests, validated on page refresh via `/auth/me`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router v7, Axios |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| Auth | bcrypt (password hashing, cost factor 12), JWT (`jsonwebtoken`) |
| Email | Nodemailer (password reset emails) |
| Validation | express-validator (server-side), custom client-side helpers |
| Rate limiting | express-rate-limit (auth endpoints capped at 10 req / 15 min) |

---

## Project Structure

```
Round 2/
├── backend/
│   ├── src/
│   │   ├── app.ts                    # Express app setup
│   │   ├── index.ts                  # Server entry point
│   │   ├── controllers/
│   │   │   └── auth.controller.ts    # register, login, forgotPassword, resetPassword, getMe
│   │   ├── routes/
│   │   │   └── auth.routes.ts        # POST /auth/register, /login, /forgot-password, /reset-password
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts    # JWT verification middleware
│   │   │   └── validate.middleware.ts
│   │   ├── models/
│   │   │   └── user.model.ts
│   │   ├── db/
│   │   │   └── pool.ts               # PostgreSQL connection pool
│   │   └── utils/
│   │       ├── bcrypt.ts             # hashPassword / comparePassword
│   │       ├── jwt.ts                # signToken / verifyToken
│   │       └── email.ts             # sendPasswordResetEmail (Nodemailer)
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── auth.ts               # Axios client — all auth API calls
    │   ├── types/
    │   │   └── auth.ts               # Shared TS types + validatePassword() helper
    │   ├── context/
    │   │   └── AuthContext.tsx        # Global auth state, login/logout, token validation
    │   ├── components/
    │   │   └── PrivateRoute.tsx       # Redirects to /login if unauthenticated
    │   ├── pages/
    │   │   ├── LoginPage.tsx          # /login
    │   │   ├── RegisterPage.tsx       # /register
    │   │   ├── ForgotPasswordPage.tsx # /forgot-password
    │   │   ├── ResetPasswordPage.tsx  # /reset-password?token=…
    │   │   └── DashboardPage.tsx      # /dashboard (protected)
    │   ├── App.tsx                    # BrowserRouter + all route definitions
    │   └── App.css                    # Full auth UI design system
    ├── .env                           # VITE_API_URL
    ├── package.json
    └── tsconfig.json
```

---

## Features

- ✅ **Email-based authentication** — no usernames, only email + password
- ✅ **Password hashing** — bcrypt with cost factor 12
- ✅ **JWT tokens** — signed on login/register, verified on every protected request
- ✅ **Password reset via email** — one-time token with expiry, sent via Nodemailer
- ✅ **Client-side validation** — instant feedback before hitting the API
- ✅ **Live password rule indicators** — ✓/✗ checklist updates as the user types
- ✅ **Protected routes** — `PrivateRoute` component guards `/dashboard`
- ✅ **All HTML forms use `method="post"`** — correct HTTP semantics on every `<form>`
- ✅ **Rate limiting** — auth endpoints limited to 10 requests per 15 minutes
- ✅ **Accessible forms** — `aria-describedby`, `role="alert"`, `role="status"`, semantic labels

---

## Authentication Flow

```
Register          → POST /api/auth/register   → bcrypt hash → INSERT user → return JWT
Login             → POST /api/auth/login      → compare hash → return JWT
Forgot password   → POST /api/auth/forgot-password → generate token → send email
Reset password    → POST /api/auth/reset-password  → verify token/expiry → update hash
Protected request → GET  /api/auth/me         → verify JWT → return user info
```

---

## Password Rules

Every password (registration and reset) must satisfy **all three** rules:

| Rule | Requirement |
|---|---|
| Length | Minimum **8 characters** |
| Uppercase | At least **1 uppercase letter** (A–Z) |
| Number | At least **1 number** (0–9) |

Validation runs on both the **client** (`validatePassword()` in `src/types/auth.ts`) and the **server** (`express-validator` in `auth.routes.ts`).

---

## Environment Variables

### Backend — `backend/.env` (copy from `.env.example`)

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

### Frontend — `frontend/.env`

```env
VITE_API_URL=http://localhost:4000/api
```

---

## Running the App

### 1. Backend

```bash
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev            # starts on http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev            # starts on http://localhost:5173
```

### 3. Database migration

Run the SQL migration in `backend/src/db/` against your PostgreSQL instance to create the `users` table with columns: `id`, `email`, `password_hash`, `reset_token`, `reset_token_expiry`, `created_at`.

---

## API Endpoints

| Method | Path | Auth required | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | No | Register a new user |
| `POST` | `/api/auth/login` | No | Login, returns JWT |
| `POST` | `/api/auth/forgot-password` | No | Send password reset email |
| `POST` | `/api/auth/reset-password` | No | Reset password with token |
| `GET` | `/api/auth/me` | Yes (Bearer JWT) | Get current user info |

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
