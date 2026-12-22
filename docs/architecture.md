# Architecture

## The big picture

```mermaid
flowchart LR
    U([Person in a browser]) -->|HTTPS| W[React website<br/>client/]
    W -->|JSON + login cookie<br/>/api/...| A[Express API<br/>server/]
    A -->|Mongoose| D[(MongoDB Atlas)]
    A -->|internal HTTP| M[FastAPI ML service<br/>ml-service/]
    M --> F[(Trained model files<br/>XGBoost, XLM-RoBERTa)]
    C[Google Colab<br/>training notebooks] -.->|exports| F
    O[OpenStreetMap + HDX + survey] -.->|import scripts| D
```

- The **browser only talks to the Express API.** It never reaches the database or the ML service directly.
- The **ML service is separate** because the models are written in Python. The API asks it for sentiment and
  predictions, and saves the results with the review or area.
- **Training happens in Google Colab** (free GPU). Only the finished model files are copied into the service.

## Inside the API: layers

Each request passes through the same layers, so every part has one job:

```
route        auth.routes.ts         which URL, which checks run first
 └ validate  validate.ts + Zod      is the input the right shape? (400 if not)
 └ guard     auth.ts                logged in? right role? (401 / 403 if not)
 └ service   auth.service.ts        the actual rules (hash password, compare, ...)
 └ repository user.repository.ts    save and load data
      ├ MongoUserRepository         real app: MongoDB
      └ MemoryUserRepository        tests: a simple in-memory Map
 └ errors    error.ts               one JSON error shape for everything
```

`createApp()` in `server/src/app.ts` receives its repositories from outside (**dependency injection**).
`server.ts` passes the MongoDB versions; the tests pass in-memory ones. This is why the 38 API tests run in a few
seconds without a database, while `npm run test:db` still tests the real MongoDB code.

## Log in, step by step

```mermaid
sequenceDiagram
    actor P as Person
    participant W as React website
    participant A as Express API
    participant D as MongoDB
    P->>W: types email + password, clicks Log in
    W->>A: POST /api/auth/login {email, password, remember}
    A->>A: rate limit check, Zod validation
    A->>D: find user by email (with password hash)
    D-->>A: user or nothing
    A->>A: bcrypt compare (runs even if no user, same timing)
    alt correct
        A-->>W: 200 {user} + Set-Cookie: livoreya_token (httpOnly)
        W-->>P: opens the Explore map
    else wrong
        A-->>W: 401 "The email or password is not correct."
        W-->>P: shows the message, stays on the form
    end
```

## Main design decisions

| Decision | Why | Alternative we did not pick |
| --- | --- | --- |
| Login token in an **httpOnly cookie** | Page scripts cannot read it, so an XSS bug cannot steal it | `localStorage` token: easy to steal with XSS |
| **Zod** checks every request body | One schema gives the type, the rules and the error messages | Hand-written `if` checks: easy to miss a field |
| **Repository interfaces** | Fast tests without a database; MongoDB stays in one place | Calling Mongoose everywhere: slow, hard-to-test code |
| **Separate Python ML service** | XGBoost, SHAP and Hugging Face models are Python libraries | Running models in Node: weak library support |
| **TypeScript strict** in both apps | Many bugs are caught before the code runs | Plain JavaScript |
| **Vite proxy** in development | Website and API look like one address, so cookies just work | CORS with cross-site cookies in development |

## Folder map

```
livoreya/
├─ client/src/
│  ├─ auth/          who is logged in (AuthProvider, RequireAuth)
│  ├─ components/    Header, Logo, TextField, Icons, Layout
│  ├─ lib/           api() fetch wrapper, shared types
│  ├─ pages/         one file per page (Home, Auth, Account, ...)
│  └─ styles/        design tokens and shared classes from the final UI
├─ server/src/
│  ├─ config/        environment settings, checked at start-up
│  ├─ db/            MongoDB connection
│  ├─ lib/           errors, password hashing, tokens
│  ├─ middleware/    validation, auth guards, rate limit, error handler
│  ├─ modules/       one folder per feature: auth, users, divisions (later: places, reviews, scores)
│  └─ scripts/       seed.ts
├─ server/tests/     API tests (in-memory) and db/ tests (real MongoDB)
├─ ml-service/app/   FastAPI app and schemas
└─ docs/             this file, api.md, security.md
```
