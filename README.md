# Employee Onboarding — Administration Dashboard

A web dashboard for reviewing employee onboarding applications, managing records and administering organizational workflows.

## Architecture

![Static architecture diagram](docs/architecture.svg)

## Features

- Authentication and protected dashboard routes
- Employee search, filtering and document review
- Application approval and correction workflows
- Employee update-request management
- Administrative users, banks and organizational units
- Reports and activity logs

## Technology stack

React · TypeScript · Vite · Tailwind CSS · TanStack Query · Axios · React Router

## Getting started

```bash
npm ci
npm run dev
```

Set `VITE_API_URL` in a local environment file to the development backend's API base URL, including `/api`. Without this variable, the client uses the relative `/api` path.

```bash
npm run lint
npm run build
```

## Repository structure

| Directory | Purpose |
| --- | --- |
| `src/pages/` | Dashboard screens |
| `src/components/` | Reusable UI |
| `src/api/` and `src/services/` | Backend integrations |
| `src/hooks/` | Data access and UI logic |
| `src/routes/` | Navigation and route guards |

## Related repositories

- [Backend API](https://github.com/rmp7439/onboarding-backend)
- [Mobile onboarding app](https://github.com/rmp7439/onboarding-mobile)

Use an isolated development backend with synthetic data. Client-side route guards do not replace server-side authorization.
