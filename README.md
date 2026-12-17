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
Requirements: Node.js, MySQL.

```bash
cd backend
npm install
cp .env.example .env     # then fill in your own values; JWT_SECRET is required
node seed.js             # optional: sample data
npm start                # API on http://localhost:3000
```
```bash
cd frontend
npm install
npm start                # http://localhost:3000 is taken by the API, accept the prompt to use another port
```
The frontend calls the API at `http://localhost:3000` and uses a Google OAuth client ID set in
`frontend/src/App.js`; replace it with your own to use Google sign-in.

`JWT_SECRET` has no default: the API refuses to start until it is set in `backend/.env`.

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
