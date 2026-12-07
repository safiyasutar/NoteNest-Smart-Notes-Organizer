# NoteNest – Smart Notes Organizer

NoteNest is a full-stack student productivity SaaS platform designed to help students create, organize, edit, search, and export academic notes in a calm, lavender-themed glassmorphism workspace.

## Features

- **Authentication & Privacy**: Secure email/password registration, login (`Remember me` persistence), password reset flow, `bcryptjs` password hashing, and JWT-protected per-user data isolation.
- **Dashboard & Analytics**: Personalized greeting, live stats (Total Notes, Total Subjects, Favorite Notes, Recently Updated), daily motivational quote, recently viewed notes, and study reminders.
- **Rich Text Note Editor**: Headings (`H1`–`H3`), bold, italic, underline, bullet & numbered lists, text alignment, blockquotes, custom `#tags`, subject assignment, live word counter, reading time estimate, and automatic saving with real-time save status.
- **Subject Management**: Create, rename, color-code, icon-customize, and delete subjects (including 1-click starter CS presets: Data Structures, Java Programming, Mathematics, Digital Design, Operating Systems, Computer Networks).
- **Search & Filtering**: Search across note titles, content, subjects, and tags; filter by Favorites, Pinned, Recently Created, Recently Edited, Archived, and Trash (with restore & permanent delete).
- **Calendar & Reminders**: Interactive monthly calendar showing note activity and scheduled study reminders.
- **Exports & Themes**: Individual note PDF downloads (`jsPDF`), full-library Markdown/JSON export, file import (`.txt`, `.md`, `.html`), profile avatar upload, and Light/Dark mode saved per user.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Lucide React, jsPDF
- **Backend**: Node.js, Express, Helmet, CORS, Morgan
- **Database**: SQLite (`better-sqlite3` with WAL mode and foreign keys)
- **Auth**: `bcryptjs` + `jsonwebtoken`

## Project Structure

```text
project-1/
├── package.json              # Root scripts (install:all, dev, build, start)
├── .env.example              # Environment variable template
├── backend/
│   ├── package.json
│   ├── .env
│   └── src/
│       ├── server.js         # Express app & static build serving
│       ├── config/db.js      # SQLite schema & initialization
│       ├── middleware/       # JWT auth & error handling
│       ├── routes/           # auth, notes, subjects, tags, reminders, profile
│       └── utils/            # HTML sanitization & helpers
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── context/          # AuthContext, ThemeContext, ToastContext
        ├── services/api.js   # REST API client
        ├── utils/            # Formatters & PDF/Markdown/JSON export
        ├── components/       # Layout, RichTextEditor, NoteCard, SubjectCard, Modals
        └── pages/            # All 16 public & authenticated pages
```

## Installation & Running Locally

### 1. Prerequisites

- Node.js v18+ (tested with Node.js v22 LTS)
- npm

### 2. Install Dependencies

From the project root (`project-1`):

```bash
npm install
npm run install:all
```

### 3. Configure Environment Variables

Copy `.env.example` to `backend/.env` if not already present and update `JWT_SECRET` for production:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_random_secret_key
FRONTEND_URL=http://localhost:5173
DB_PATH=./data/notenest.db
```

*(Note: Google OAuth login is only shown when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured in `backend/.env`.)*

### 4. Run in Development Mode

Starts both the Express backend (`http://localhost:5000`) and Vite React frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

### 5. Build for Production

```bash
npm run build
npm start
```

When built, the Express backend serves the compiled frontend directly from `frontend/dist` at `http://localhost:5000`.
