# Round 1 — User Authentication System (Flask + SQLite)

> A server-rendered user authentication system built with Python Flask and SQLite.

---

## What Has Been Done

Based on the actual source files (`app.py`, `models.py`, `forms.py`):

- User **registration** with username, email, and password
- User **login by email** and logout
- **Session-based authentication** using Flask-Login (`login_user`, `logout_user`, `login_required`)
- **"Remember Me"** checkbox on login
- Passwords **hashed with bcrypt** via Flask-Bcrypt
- **Form validation:**
  - Username: required, 3–80 characters
  - Password: required, min 6 characters, must match confirmation
  - Email: required, valid email format
  - Duplicate username and duplicate email both raise validation errors
- **Protected dashboard** route — unauthenticated users are redirected to login
- **Flash messages** for success, error, and info feedback
- **CSRF protection** on all forms via Flask-WTF
- Auto-redirects authenticated users away from login/register pages

---

## Missing Pieces

- **No password strength rules** beyond minimum 6 characters (no uppercase, no number requirement)
- **No password reset** functionality (no forgot-password flow, no email sending)
- **No rate limiting** or brute-force protection
- **No account lockout** after repeated failed login attempts
- **No JWT** — authentication is session/cookie-based only
- **No RESTful API** — GET and POST are handled in the same route function; no JSON responses
- **No frontend-backend separation** — server-rendered Jinja2 templates only
- **No proper HTTP status codes** returned from routes (always renders 200 even on validation failure)

---

## Solutions Added from Previous Round

> This is Round 1 — the starting baseline. There is no previous round.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Language  | Python 3.8+                             |
| Framework | Flask                                   |
| Database  | SQLite (via Flask-SQLAlchemy)           |
| Auth      | Flask-Login (sessions), Flask-Bcrypt    |
| Forms     | Flask-WTF / WTForms (CSRF protection)   |

---

## Project Structure

```
Round 1/
├── app.py              # Application entry point and all route handlers
├── config.py           # Configuration (SECRET_KEY, DATABASE_URL)
├── models.py           # User model with set_password / check_password
├── forms.py            # RegistrationForm and LoginForm with validators
├── requirements.txt    # Python dependencies
└── templates/
    ├── base.html       # Base layout with navigation
    ├── home.html       # Landing page
    ├── register.html   # Registration form
    ├── login.html      # Login form with Remember Me
    └── dashboard.html  # Protected dashboard
```

---

## Getting Started

### Prerequisites
- Python 3.8+

### Installation

1. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the application:
   ```bash
   python3 app.py
   ```

4. Visit [http://127.0.0.1:5000](http://127.0.0.1:5000)

> The SQLite database (`users.db`) is created automatically on first run via `db.create_all()`.

---

## Routes

| Route        | Method    | Description                        | Auth Required |
|--------------|-----------|------------------------------------|---------------|
| `/`          | GET       | Home / landing page                | No            |
| `/register`  | GET, POST | Registration form + submission     | No            |
| `/login`     | GET, POST | Login form + submission            | No            |
| `/dashboard` | GET       | Protected user dashboard           | Yes           |
| `/logout`    | GET       | Log out and redirect to home       | Yes           |

---

## License

MIT License
