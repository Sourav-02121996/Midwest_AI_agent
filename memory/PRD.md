# Midwest AI Growth Copilot — PRD

## Original Problem Statement
Build a polished full-stack prototype web app called "Midwest AI Growth Copilot" to demonstrate how an AI Applications Co-op (Marketing Focus) at Midwest Filtration — an industrial filtration manufacturer — could use AI to help marketing, sales, and leadership teams. Use realistic dummy data; AI outputs can be simulated. Interview-demo ready.

## User Personas
- **Marketing Manager** — generates content, runs research, monitors brand voice
- **Sales Rep** — triages inquiries, qualifies leads, drafts replies fast
- **Marketing/Sales Leader** — reviews AI-driven recommendations and KPIs

## Architecture
- FastAPI backend with JWT auth (bcrypt + PyJWT), seeded demo user, MongoDB for users only, all business data in-memory (deterministic)
- React frontend, react-router, axios with Bearer interceptor, Tailwind + shadcn/ui, Recharts, lucide-react, sonner for toasts
- AppLayout with persistent sidebar (slate-900) and sticky topbar
- Mock-AI endpoints generate structured, realistic outputs from input keywords (no LLM cost)

## Core Requirements (Static)
1. Login page (single demo user)
2. Dashboard — 6 KPI cards + 4 Recharts charts
3. AI Customer Inquiry Assistant (analyze + structured output)
4. AI Marketing Content Assistant (generate + improve)
5. Lead Qualification (table + detail sheet)
6. Brand Voice Checker (scores + before/after diff)
7. Prompt Library (categories, search, copy)
8. Market Research Assistant
9. Leadership Recommendations
10. AI Workflow Builder (7-step horizontal flow)

## What's Been Implemented (2026-02-13)
- Full backend with all 10 routes above + JWT login/logout/me
- Demo user seeded idempotently (`demo@midwestfiltration.com` / `Midwest123!`)
- All 9 app pages + Login + ProtectedRoute + AppLayout + sidebar
- Recharts dashboards, sheet-based lead detail, copy-to-clipboard prompts, toast notifications
- Design follows Industrial Swiss Minimalist guidelines (Outfit/IBM Plex Sans, slate-900 sidebar, blue-600 accent)
- All interactive elements have `data-testid` attributes

## Backlog (P1/P2)
- P1: Add a saved-history view for Inquiry & Content runs
- P1: PDF/email export for Leadership Recommendations page
- P2: Real LLM swap behind the same endpoints (drop-in)
- P2: Multi-user, role-based access
- P2: CRM integration (HubSpot/Salesforce) for live lead data

## Next Tasks
- End-to-end testing across all 10 routes
- Polish any failures from testing agent
