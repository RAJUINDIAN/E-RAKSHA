# E-RAKSHA – Intelligent E-Governance Fraud Detection System

Frontend starter built with React, Vite, JavaScript (JSX), Tailwind CSS v4,
React Router, Lucide React and Recharts.

> **Prototype only.** There is no backend, no authentication, no fraud detection
> logic and no connection to any government service.

## Setup

Requires Node.js 20.19+ or 22.12+.

1. Copy your logo to `public/images/e-raksha-logo.webp` (transparent background recommended).
2. Run:

```bash
npm install
npm run dev
```

3. Open the address Vite prints (usually http://localhost:5173).

Other commands: `npm run build`, `npm run preview`.

## Flow

`/` loading screen (about 3 seconds) → `/login` placeholder.

On the development server, the login page has a **Preview admin pages** link.
In production builds, every `/admin` route redirects to `/login`
(see `src/components/ProtectedRoute.jsx`).

## Admin routes

All under `/admin/`: `dashboard`, `data-management`, `scholarship-monitoring`,
`welfare-monitoring`, `cyber-fraud-monitoring`, `admin-activity`,
`apriori-analysis`, `investigation-centre`, `audit-trail`, `reports`.

## Structure

- `src/components` – reusable UI (`PagePlaceholder.jsx` is shared by the unfinished pages)
- `src/pages` – one file per screen
- `src/layouts` – admin frame
- `src/styles` – global and loading screen CSS
- `src/services` – API wrapper for a future backend

## Next steps

1. Design the backend and data model.
2. Add server-side authentication and role-based authorisation.
3. Replace `ProtectedRoute` with a real session check.
4. Connect pages through `src/services/api.js`.

For deployment, configure the host to serve `index.html` for unknown paths.
