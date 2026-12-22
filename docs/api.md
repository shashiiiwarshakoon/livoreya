# API reference

Base address in development: `http://localhost:5173/api` (Vite passes it on to the API on port 4000).

All bodies are JSON. The login cookie `livoreya_token` is sent automatically by the browser.

## Errors

Every error has the same shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Please check the highlighted fields.", "fields": { "email": "Enter your email." } } }
```

| Status | `code`               | When                                          |
| ------ | -------------------- | --------------------------------------------- |
| 400    | `VALIDATION_ERROR`   | A field is missing or wrong (`fields` says which) |
| 400    | `BAD_JSON`           | The body is not valid JSON                    |
| 401    | `UNAUTHORIZED`       | Not logged in, or the token is invalid/expired |
| 401    | `BAD_CREDENTIALS`    | Wrong email or password (same for both)       |
| 403    | `FORBIDDEN`          | Logged in, but the role is not allowed, or the account is suspended |
| 404    | `NOT_FOUND`          | No such route or item                         |
| 409    | `CONFLICT`           | The email already has an account              |
| 429    | `TOO_MANY_REQUESTS`  | Too many log in / sign up tries from one IP   |
| 500    | `INTERNAL_ERROR`     | A bug on our side (details are hidden in production) |

## Endpoints (Sprint 1)

| Method | Path                     | Who        | What it does |
| ------ | ------------------------ | ---------- | ------------ |
| GET    | `/api/health`            | anyone     | `{ status: "ok", db: "up" }` |
| POST   | `/api/auth/register`     | anyone     | Creates an account and logs in. Body: `fullName`, `email`, `password`, `role` (`user` or `owner`), `acceptTerms: true`. Returns `201 { user }`. |
| POST   | `/api/auth/login`        | anyone     | Body: `email`, `password`, `remember` (optional). Returns `200 { user }`. With `remember: true` the cookie lasts 7 days; otherwise it ends when the browser closes. |
| POST   | `/api/auth/logout`       | anyone     | Clears the cookie. Returns `204`. |
| GET    | `/api/auth/me`           | logged in  | Returns `{ user }` for the current cookie. |
| GET    | `/api/divisions`         | anyone     | The 13 divisions in order: `{ divisions: [{ order, slug, name, nameSi }] }` |
| GET    | `/api/divisions/:slug`   | anyone     | One division, e.g. `/api/divisions/maharagama` |

The `user` object is always `{ id, fullName, email, role, createdAt }`. It never includes the password hash.

## ML service (internal)

| Method | Path      | What it does |
| ------ | --------- | ------------ |
| GET    | `/health` | `{ status, version, models_loaded }` |

Interactive docs: http://127.0.0.1:8000/docs when the service is running.
