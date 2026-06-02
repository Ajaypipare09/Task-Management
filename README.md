# Task Management

## Daily Task Assignment and Management System for PCMC

A comprehensive full-stack web application for Pimpri Chinchwad Municipal Corporation (PCMC) built with React, TypeScript, Tailwind CSS, and Supabase.

### Features

- **5 Role-Based Authentication**: Admin, Municipal Commissioner (MC), Additional Municipal Commissioner (AMC), Deputy Municipal Commissioner (DMC), Officer/Staff
- **Professional Government Dashboard**: Navy blue (#1B3A6B), white, and amber (#BF8F00) accent colors
- **Multiple Dashboards**: Role-specific dashboards for DMC, Officer, MC/AMC with KPIs and analytics
- **Task Management**: Create, assign, track, and manage daily tasks
- **Performance Analytics**: Charts, leaderboards, and completion tracking
- **Escalation Management**: Multi-level escalation alerts
- **Master Data Management**: Admin CRUD for departments, designations, employees, etc.

### Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/ui
- **Backend**: Supabase (Auth + Database)
- **Charts**: Recharts
- **State Management**: Zustand
- **Routing**: React Router v6
- **Build Tool**: Vite

### Getting Started

```bash
# Install dependencies
npm install
# or
bun install

# Start development server
npm run dev

# Start backend API (in another terminal)
npm run dev:backend

# Build for production
npm run build

# Run tests
npm run test
```

### Backend API (Local)

This repo now includes a local Node/Express backend at `backend/`.

```bash
cd backend
npm install
npm run dev
```

Base URL: `http://localhost:8080/api`

Implemented resources:
- `tasks`
- `master-data`
- `users`
- `departments`
- `designations`
- `escalations`

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── layout/         # Layout components (sidebar, navbar)
│   ├── ui/             # Shadcn/ui components
│   └── ...
├── pages/              # Page components
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
├── types/              # TypeScript type definitions
├── lib/                # Library setup (Supabase, stores)
├── locales/            # i18n translations
├── App.tsx             # Main app component
└── main.tsx            # Entry point
```

### Environment Variables

Create a `.env.local` file:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### License

MIT
