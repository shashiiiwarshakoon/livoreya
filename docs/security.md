# Security, privacy and testing

## Security controls (mapped to the OWASP Top 10, 2021)

| OWASP risk | What Livoreya does now | Where | Test |
| --- | --- | --- | --- |
| A01 Broken access control | Roles checked on the server (`requireRole`). Nobody can sign up as admin. A suspended or deleted user is locked out at once. | `middleware/auth.ts`, `auth.schemas.ts` | `units.test.ts`, `auth.test.ts` |
| A02 Cryptographic failures | bcrypt (cost 12) for passwords. JWT signed with HS256 and a secret of 32+ characters. Cookie is `Secure` in production. | `lib/password.ts`, `lib/tokens.ts` | `auth.test.ts`, `units.test.ts` |
| A03 Injection | Zod keeps only known fields with the right types, so `{ "$gt": "" }` is refused. Mongoose `sanitizeFilter` and `strictQuery` as a second layer. React escapes all text. | `auth.schemas.ts`, `db/mongo.ts` | "refuses NoSQL-injection style input" |
| A04 Insecure design | Same message for unknown email and wrong password. bcrypt runs even for unknown emails (same timing). | `auth.service.ts` | "gives the same answer..." |
| A05 Security misconfiguration | Helmet security headers, no `X-Powered-By`, CORS allows only our website, start-up stops if settings are missing. | `app.ts`, `config/env.ts` | `api.test.ts`, `units.test.ts` |
| A07 Identification and authentication failures | Password rules (8+ chars, letter + number, 72-byte bcrypt limit). Rate limit on log in and sign up. Token in an httpOnly, SameSite=Lax cookie. Tokens with `alg: none` or a wrong signature are refused. | `auth.schemas.ts`, `rateLimit.ts`, `auth.routes.ts` | `auth.test.ts`, `units.test.ts` |
| A09 Logging and monitoring failures | Unexpected errors are logged on the server. Stack traces never go to the browser in production. | `middleware/error.ts` | "hides the details of unexpected errors" |

Planned for later sprints: password reset by email, phone numbers blocked in review text, admin moderation log,
upload checks for place photos (type and size), and dependency checks with `npm audit` in CI.

## Privacy

- Reviews are shown **without names** (the sign-up form says so before the account is made).
- The token holds only the user id and role, not the name or email.
- Secrets live in `.env`, which Git ignores. `.env.example` shows the names only.
- A *Privacy and your data* page is planned for the final sprint.
- Relevant law: Sri Lanka Personal Data Protection Act, No. 9 of 2022.

## Testing

| Suite | Command | What it covers | Count (Sprint 1) |
| --- | --- | --- | --- |
| API tests | `npm test --workspace server` | Every auth rule, roles, errors, headers, CORS, divisions, rate limit | 38 |
| Database tests | `npm run test:db` | The real MongoDB repositories (unique email, hidden hash, ordering) | 5 |
| Website tests | `npm test --workspace client` | Log in, sign up, field errors, show/hide password, protected pages, API wrapper | 12 |
| ML service | `pytest` in `ml-service/` | Health endpoint | 2 |

Server line coverage: about 97% (`npm run test:coverage --workspace server`).
