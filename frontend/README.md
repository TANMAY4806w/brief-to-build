# BriefToBuild — Frontend (Next.js 15)

Industrial B2B SaaS frontend for **BriefToBuild** built with Next.js 15 (App Router), TypeScript, Tailwind CSS, `motion/react`, and `mermaid`.

- **Live Production URL:** https://brief-to-build-liart.vercel.app

## Routes
- `/` — SaaS Overview Homepage (interactive 4-step `PipelinePreview`, capabilities, comparison table)
- `/about` — System Architecture & Zero-Assumption Guardrails
- `/workspace` — 4-Step Guided SaaS Workspace (`1. Intake` → `2. Verify & Clarify` → `3. Architect & Cost` → `4. Export SOW`)

## Scripts
```powershell
npm run dev      # Start dev server on http://localhost:3000
npm run build    # Production build & typecheck
npx vitest run   # Run frontend unit tests
```

## Environment
Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` (defaults to `http://localhost:8000`).
