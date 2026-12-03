# ARHA

Marketing site for **ARHA** (Arha Ventures) — construction and interiors studio based in Bengaluru.

Built with React, Vite, TypeScript, Tailwind, GSAP, and React Three Fiber. Contact and lead-magnet enquiries use a native form styled to the site that posts to Smart CRM.

## Stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS 4
- **Motion / 3D:** GSAP, Framer Motion, Three.js / R3F
- **Leads:** Native form → Smart CRM `form-api` (no iframe, no Supabase)

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
npm run test
npm run typecheck
npm run lint
```

## Enquiry flow

1. Contact page (`/contact`) → full native `CrmLeadForm` (optional project detail fields)
2. Homepage lead magnet → short form (name / phone / email) posting to the **same** CRM form API

Hosted form URL: `https://form.arhaconstructions.com/form/website-leads-mx61csdi`  
Submissions `POST` to `myappzbackend.com/functions/v1/form-api`.

## Deploy

Configured for Vercel (`vercel.json` SPA rewrite). Static assets live under `public/`.
