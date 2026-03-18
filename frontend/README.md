# MaterialFlow

This project now supports two runtime modes.

## Mode 1: Electron Desktop (local data)

- Frontend runs in Electron renderer.
- Business logic and storage run in Electron main process.
- Data file: `%APPDATA%/MaterialFlow/materialflow-data.json`.

Run:

```sh
npm install
npm run dev
```

If your shell has `ELECTRON_RUN_AS_NODE=1`:

```powershell
$env:ELECTRON_RUN_AS_NODE=''
npm run dev
```

## Mode 2: Web + Laravel API

- Frontend runs in browser via Vite.
- API calls go to `http://localhost:8000/api`.
- Requires Laravel backend dependencies (`backend/vendor`) and migrated DB.

Run both frontend and backend together:

```sh
npm run dev:web:api
```

`npm run backend:serve` automatically tries to find PHP (including winget install paths).

Or run separately:

```sh
# terminal 1
cd ../frontend
npm run backend:serve

# terminal 2
cd ../frontend
npm run dev:web
```

## Build Windows installer

```sh
npm run build:electron
```

Output: `release/`.
