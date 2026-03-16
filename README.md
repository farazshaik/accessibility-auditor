# Accessibility Auditor

A full-stack WCAG 2.1 accessibility scanner. Paste any public URL and get a detailed report of accessibility violations, sorted by severity, with specific fix guidance.

**Live demo:** [your-app.vercel.app](https://your-app.vercel.app)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express, Playwright, axe-core |
| CI/CD | GitHub Actions |
| Frontend hosting | Vercel (free) |
| Backend hosting | Render (free) |

---

## Run Locally

### 1. Clone the repo
```bash
git clone https://github.com/farazshaik/accessibility-auditor.git
cd accessibility-auditor
```

### 2. Start the backend
```bash
cd backend
npm install
npx playwright install chromium   # install headless browser (one-time)
cp .env.example .env
npm run dev
# API running at http://localhost:4000
```

### 3. Start the frontend
```bash
cd ../frontend
npm install
cp .env.example .env
npm run dev
# App running at http://localhost:5173
```

---

## Deploy

### Backend → Render (free)
1. Go to [render.com](https://render.com) → New Web Service
2. Connect this GitHub repo
3. Set root directory: `backend`
4. Build command: `npm install && npx playwright install chromium`
5. Start command: `npm start`
6. Add env var: `FRONTEND_URL` = your Vercel URL

### Frontend → Vercel (free)
1. Go to [vercel.com](https://vercel.com) → Import Git Repository
2. Set root directory: `frontend`
3. Add env var: `VITE_API_URL` = your Render backend URL
4. Deploy

---

## Project Structure

```
accessibility-auditor/
├── backend/
│   └── src/
│       ├── index.js      # Express server + routes
│       └── scanner.js    # Playwright + axe-core scanning logic
└── frontend/
    └── src/
        ├── App.tsx              # Main app shell
        ├── types/audit.ts       # TypeScript interfaces
        └── components/
            ├── SummaryCard.tsx  # Score + stats overview
            └── ViolationCard.tsx # Individual violation with fix guidance
```

---

## Features

- Scans any public URL for WCAG 2.0/2.1 A and AA violations
- Violations sorted by severity: critical → serious → moderate → minor
- Accessibility score (0–100) calculated from violation severity
- Fix guidance for each violation from axe-core
- Affected HTML elements shown in code blocks
- Filter violations by severity level
- Links to official WCAG documentation per violation

---

Built by [Ahmar Faraz](https://github.com/farazshaik)
