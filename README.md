# React Lab — Day 02 (Complete Full-Stack Learning Project)

A single, connected learning workspace for the Day 02 React syllabus. It combines React + Vite, an Express API, and a persistent SQLite database. The seven practicals are part of one application rather than separate mini-projects.

## Start the project on Windows

**Recommended:** double-click `start-project.bat`. On the first run it installs dependencies, then starts the frontend and backend together.

Or open this folder in VS Code → Terminal and run:

```powershell
npm install
npm run dev
```

Open **http://localhost:7070**. Keep the terminal open while using the app. Press `Ctrl + C` to stop the servers.

Requirements: Node.js 20 or newer and npm. The package versions are selected for a modern Node.js installation, including Node 24.

## Exact ports and important files

| Purpose | Port / file |
|---|---|
| React website (Vite) | `http://localhost:7070` |
| Express API | `http://127.0.0.1:7071` |
| API health check | `http://127.0.0.1:7071/api/health` |
| Vite-to-Express proxy | `vite.config.js` |
| React application and practicals | `src/App.jsx` |
| React entry point | `src/main.jsx` |
| Website styling | `src/App.css` |
| API routes and validation | `server/index.js` |
| SQLite creation and seed data | `server/db.js` |
| Persistent database (created on first run) | `data/react-day2.sqlite` |
| One-click Windows launcher | `start-project.bat` |

The browser uses the Vite server on port **7070**. Requests beginning with `/api` are proxied to Express on port **7071**. You do not need to configure CORS or enter the backend address in the browser.

## Day 02 practicals and algorithms / logic

1. **Counter Studio** — `onClick`, `useState`, functional state updates, step-size control, reset and recent-value history.
2. **Login / Logout** — controlled form fields, email-format validation with a regular expression, boolean state and conditional rendering. This is a frontend-only learning simulation; it is not real authentication and sends/stores no credentials.
3. **Employee Manager** — Create, read, search, filter and delete (CRUD) employee records. Search uses case-insensitive substring matching; department filtering uses equality matching. Express validates input and uses parameterised SQLite statements. Records persist after refresh.
4. **Dashboard Tabs** — parent component owns the selected tab and passes data plus a callback to the child panel through props. The child can request a parent state update.
5. **Password Studio** — four rule checks: minimum 8 characters, both lowercase and uppercase letters, at least one digit, and at least one non-alphanumeric symbol. The score is the number of passed rules (0–4), mapped to a simple Weak/Fair/Good/Strong label. This is an educational heuristic, not a security audit. Use sample text only; never enter a real password.
6. **Character Analyzer** — derives character count from string length, words by splitting trimmed text on whitespace, lines by counting newline-separated segments, and estimated reading time at 200 words per minute. Input is capped at 500 characters.
7. **Digital Clock** — `useEffect` starts a one-second interval; cleanup calls `clearInterval` when the component unmounts. Supports 12/24-hour display and optional seconds.

## State and database persistence

- React `useState` stores interactive UI values.
- `useEffect` handles initial API loading, theme updates, toast cleanup and the clock interval lifecycle.
- `useMemo` derives the filtered employee list from employees, search text and department selection.
- Employee records and practical completion progress are stored in SQLite.
- The database and sample employee records are created automatically on the first backend start.
- To reset saved learning data, stop the app and delete `data/react-day2.sqlite`. The database is recreated on the next start.

## If the app does not start

- If port 7070 is occupied, close the other Vite/React terminal. If port 7071 is occupied, stop the other local API process.
- Check the health URL: `http://127.0.0.1:7071/api/health`.
- If `npm install` fails, keep the full terminal error. Do not delete the original project folder or the `data` directory.

## Production frontend build

```powershell
npm run build
```

This creates the optimized frontend in `dist/`. The normal learning workflow is `npm run dev`, which starts both required development servers together.
