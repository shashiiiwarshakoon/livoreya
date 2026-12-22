# Livoreya

**Discover your neighbourhood.** Livoreya gives each of the 13 divisions of the Colombo District a
personalised liveability score (the *LiveScore*). The score uses residents' own reviews and ratings and nearby
amenities from OpenStreetMap. Every score is explained in plain words.

Final-year individual project for PUSL3190 Computing Project (BSc (Hons) Computer Science, NSBM Green University /
University of Plymouth). Plymouth index: 10965630. Supervisor: Ms. Thisarani Wickramasinghe.

The research question comes from Choi, An, Song & Ahn (2025), *Reputation matters: residents' sentiment and housing
price*. Does adding resident opinions (AI 2) predict liveability better than amenities alone (AI 1)?

---

## What is inside

| Folder        | What it is                                       | Built with                                         |
| ------------- | ------------------------------------------------ | -------------------------------------------------- |
| `client/`     | The website people use                           | React 19, TypeScript, Vite, Tailwind CSS 4         |
| `server/`     | The API: accounts, divisions, places, reviews    | Node.js, Express 5, TypeScript, MongoDB (Mongoose) |
| `ml-service/` | Scoring and language AI, called only by the API  | Python, FastAPI (XGBoost, SHAP, XLM-RoBERTa later) |
| `docs/`       | Architecture, API reference, security and tests | Markdown + Mermaid diagrams                        |

See [docs/architecture.md](docs/architecture.md) for the diagram and the reasons behind each choice.

## Run it on your computer

You need **Node.js 22** or newer, **Python 3.11** or newer, **Git**, and a free **MongoDB Atlas** database.

```bash
# 1. Get the code and install the packages for the website and API
git clone https://github.com/<your-username>/livoreya.git
cd livoreya
npm install

# 2. Settings: copy the example and fill in your Atlas address and a long random JWT_SECRET
cp server/.env.example server/.env        # Windows PowerShell: Copy-Item server/.env.example server/.env

# 3. Put the 13 divisions (and, if set in .env, the first admin) into the database
npm run seed

# 4. Start the API (port 4000) and the website (port 5173) together
npm run dev
```

Open http://localhost:5173.

The ML service runs on its own:

```bash
cd ml-service
python -m venv .venv
source .venv/bin/activate                  # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000  # then open http://127.0.0.1:8000/docs
```

## Commands

Run these from the main `livoreya` folder.

| Command                | What it does                                                         |
| ---------------------- | -------------------------------------------------------------------- |
| `npm run dev`          | Starts the API and the website, reloading on every save              |
| `npm test`             | Runs all fast tests (server and client)                              |
| `npm run test:db`      | Tests the MongoDB code against a throw-away database (first run downloads MongoDB, about 100 MB) |
| `npm run lint`         | Finds likely bugs and bad patterns (ESLint)                          |
| `npm run format`       | Formats all code the same way (Prettier)                             |
| `npm run typecheck`    | Checks the TypeScript types                                          |
| `npm run build`        | Builds the production version                                        |
| `npm run check`        | All of the above checks in one go. Run it before every commit.       |

In `ml-service/`: `pytest` runs the tests and `ruff check .` runs the linter.

GitHub Actions runs the same checks on every push (`.github/workflows/ci.yml`).

## Progress

| Sprint | Planned dates    | Goal                                                                 | Status      |
| ------ | ---------------- | -------------------------------------------------------------------- | ----------- |
| 1      | 15 Dec – 21 Dec  | Project set-up, secure accounts (sign up, log in, roles), divisions API, CI | Done        |
| 2      | 22 Dec – 4 Jan   | Data: HDX boundaries and population, OSM amenities, survey import    | Next        |
| 3      | 5 Jan – 18 Jan   | Explore map, area pages, LiveScore, personalisation                  | Planned     |
| 4      | 19 Jan – 1 Feb   | Reviews with aspect sentiment, places, owner dashboard               | Planned     |
| 5      | 2 Feb – 15 Feb   | AI 1 vs AI 2 experiment, SHAP reasons, admin tools                    | Planned     |
| 6      | 16 Feb – 1 Mar   | Evaluation, user testing, privacy page, polish, final report         | Planned     |

## Data and licences

- Map data © OpenStreetMap contributors, under the Open Database License (ODbL). The attribution is shown on every page.
- Division boundaries and population come from the Humanitarian Data Exchange (HDX). Each dataset's licence is listed in `docs/data.md` when it is added.
- Resident survey answers are stored without names. Consent and ethics details are in `docs/data.md`.
- Rent figures were collected by hand. Nothing is scraped from listing websites.

## Security in short

- Passwords are stored as bcrypt hashes and never sent back.
- Logins use a signed token in an httpOnly, SameSite cookie, so page scripts cannot read it.
- The server checks every input with Zod. Only known fields are kept.
- Log in and sign up are rate-limited. The same error is shown for an unknown email and a wrong password.
- Roles (user, owner, admin) are checked on the server. Nobody can sign up as admin.

Full details: [docs/security.md](docs/security.md).
