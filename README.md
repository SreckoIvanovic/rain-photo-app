# Rain Photo App

A full-stack image-sharing application built with React, Express, MongoDB,
and server-side sessions. Users can publish images, vote, comment, report
inappropriate content, and browse a time-decayed popularity ranking.

This project began as university coursework and was reorganized into a clean,
self-contained portfolio repository. Runtime uploads, embedded secrets, and
generated Create React App assets are intentionally excluded.
It was uploaded after the course, one file per commit, so the commit dates from
March to June 2026 are approximate.

![The feed, newest photos first](docs/screenshots/feed.webp)

| Photo page: votes, reports and comments | Publishing a photo |
|---|---|
| ![Photo page](docs/screenshots/photo.webp) | ![Publishing form](docs/screenshots/publish.webp) |

<sub>The interface is in Slovenian. The accounts and pictures are demo data.</sub>

## Features

- Account registration and session-based authentication
- Password hashing with bcrypt
- JPEG, PNG, WebP, and GIF uploads with a 5 MB limit
- Like/dislike voting with one mutable vote per user
- Comments and duplicate-safe content reports
- Automatic hiding after three unique reports
- Popularity ranking that decays as posts age
- Configurable MongoDB, session, API, and CORS settings

## Structure

```text
backend/   Express API, Mongoose models, sessions, and image storage
frontend/  React single-page application
```

## Local setup

Requirements: Node.js, npm, Docker with Compose (or a local MongoDB server).

Start MongoDB:

```bash
docker compose up -d mongo
```

Start the API from a Bash-compatible shell:

```bash
cd backend
npm install
export SESSION_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")"
export MONGODB_URI="mongodb://127.0.0.1:27017/rain_photo_app"
export CORS_ORIGINS="http://localhost:3000"
npm start
```

PowerShell equivalent for the secret:

```powershell
$env:SESSION_SECRET = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Start the React app in a second terminal:

```bash
cd frontend
npm install
npm start
```

Then open `http://localhost:3000`.

The frontend defaults to `http://localhost:3001` for the API. Deployment
platforms should set the variables documented in `backend/.env.example` and
`frontend/.env.example` through their secret/configuration interface.

## Security notes

- `SESSION_SECRET` is required and must contain at least 32 characters.
- Session cookies are HTTP-only, same-site, and secure in production.
- CORS accepts only configured origins.
- Account updates and deletion require the matching authenticated user.
- Upload filenames are random, file types are allow-listed, and file size is
  limited.

For a real public deployment, add CSRF protection, rate limiting, email
verification, object storage, image-content validation, and automated tests.
