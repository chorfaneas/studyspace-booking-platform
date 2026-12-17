# StudySpace – Study & Co-working Space Booking

Coursework for the MSc in *Advanced Informatics and Computing Systems – Software Development and Artificial Intelligence* (track: *Artificial Intelligence and Smart Software Applications*), Department of Informatics, University of Piraeus. Course: **Software Development for the World-Wide Web**. Team project: the code includes work by other team members. Repository maintained by Christos Orfaneas.

## Purpose
A full-stack booking platform for study / co-working spaces.

Backend (`backend/`, REST API):
- Users: registration, login with JWT, Google sign-in, role change by an admin.
- Spaces: CRUD (admin only for create/update/delete).
- Reservations: create, list per user, cancel, check-in link; calendar endpoint.
- Reviews.
- `seed.js` fills the database with sample spaces and demo users.

Frontend (`frontend/`, React): home page, registration/login (including Google sign-in),
reservation form, "my reservations" and an admin dashboard.

## Technologies
Node.js, Express 5, Sequelize, MySQL, JWT, bcrypt, Google OAuth; React 19, React Router,
Bootstrap / React-Bootstrap.

## Installation
Requirements: Node.js, MySQL, and a Google Cloud OAuth client (see Configuration).

```bash
cd backend
npm install
cp .env.example .env     # then fill in your own values (see Configuration)
node seed.js             # optional: sample data
npm start                # API on http://localhost:3000
```
```bash
cd frontend
npm install
cp .env.example .env     # set REACT_APP_GOOGLE_CLIENT_ID
npm start                # http://localhost:3000 is taken by the API, accept the prompt to use another port
```
The frontend calls the API at `http://localhost:3000`.

## Configuration
All secrets live only in local `.env` files, which are git-ignored. There are no default values:
the API stops at startup and lists any missing variable, and the frontend shows an error if its
client ID is missing.

`backend/.env`

| Variable | Required | What it is / where to get it |
|---|---|---|
| `DATABASE_URL` | yes | MySQL connection string, `mysql://USER:PASSWORD@HOST:3306/DATABASE` |
| `JWT_SECRET` | yes | Any long random string; used to sign login tokens |
| `GOOGLE_CLIENT_ID` | yes | Google Cloud Console → APIs & Services → Credentials → *Create credentials* → OAuth client ID (type *Web application*) |
| `GOOGLE_CLIENT_SECRET` | yes | The client secret of that same OAuth client (same page; use *Reset secret* to rotate it) |
| `PORT` | no | API port (default 3000) |
| `BASE_URL` | no | Base URL used in check-in links (default `http://localhost:3000`) |

`frontend/.env`

| Variable | Required | What it is |
|---|---|---|
| `REACT_APP_GOOGLE_CLIENT_ID` | yes | The same OAuth client ID as `GOOGLE_CLIENT_ID` |

In the OAuth client settings, add:
- *Authorized JavaScript origins*: the URL the React app runs on (e.g. `http://localhost:3001`), used by the
  "Sign in with Google" button (`POST /api/users/google-login`);
- *Authorized redirect URIs*: `http://localhost:3000/api/users/google/callback`, used by the older
  redirect flow (`GET /api/users/google`).

The app does not send e-mail, so it needs no e-mail or Gmail app-password settings.

## Demo data
`node seed.js` **deletes and recreates all tables**, then adds sample spaces and three fictitious
local accounts, all with the password `123456`:

| E-mail | Role |
|---|---|
| `admin@coworking.gr` | admin |
| `giorgos@example.com` | user |
| `maria@example.com` | user |

These accounts exist only in your local database after seeding. They are not real accounts;
change the password if you expose the app beyond your machine.
