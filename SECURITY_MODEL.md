# Threat model — Static learning & portfolio sites

Covers three unrelated repositories that share one model: `himanshu-nakrani/himanshu-nakrani.github.io` (portfolio), `himanshu-nakrani/TensorDojo`, `himanshu-nakrani/SoftEng` (syslab). No separate infrastructure repository exists (user): in-repo Vercel / GitHub Pages / GitHub Actions config is all of it.

## User-provided facts
- **Everything is in scope, including missing or weak security headers** (user, pre-launch answer). No class is accepted risk.
- **TensorDojo's Express API server (`artifacts/api-server`) runs publicly** (e.g. on Replit) (user).
- No separate infrastructure repository (user).

## System overview and components
| Component | Code | Notes |
|---|---|---|
| Portfolio SPA | `himanshu-nakrani.github.io/portfolio-react/` | React 19 + Vite on Vercel; `vercel.json` sets CSP (hash-pinned script), HSTS, XFO, COOP/CORP; `/resume.pdf` rewrite to raw GitHub |
| TensorDojo SPA | `TensorDojo/artifacts/tensor-dojo/` | Vite/React; `vercel.json` SPA rewrite + headers; progress in localStorage |
| TensorDojo API | `TensorDojo/artifacts/api-server/`, `TensorDojo/lib/db` | Express, public; only `/api/healthz` today; CORS from `CORS_ORIGIN`; in-memory rate limiter; `trust proxy` 1; Drizzle/Postgres via `DATABASE_URL` |
| syslab SPA | `SoftEng/src/`, `SoftEng/public/sw.js` | Next.js static export to GitHub Pages (`BASE_PATH=/SoftEng`); hand-rolled service worker; localStorage progress |
| CI / supply chain | `*/.github/workflows/*`, lockfiles | Actions build/test/deploy; SoftEng deploys Pages from `main` |

Trust boundaries: visitor browser ↔ static CDN (Vercel / Pages); internet ↔ TensorDojo API; GitHub Actions runner ↔ repository secrets/Pages deploy token; npm registry ↔ build.

## Entry points
- Static pages, URL path/query/hash parsed client-side (wouter / Next router), `localStorage` state read back into the UI.
- SoftEng service worker fetch handler and cache.
- TensorDojo API: anything under `/api` on the public Express server.
- CI triggers: push, pull_request, schedule, workflow_dispatch.

## Assets
- Integrity of the sites (defacement, script injection into visitors' browsers, impersonation of the owner's portfolio).
- GitHub Actions tokens / Pages deploy permission; Vercel project.
- TensorDojo API host and its `DATABASE_URL` credential.
- No accounts and no server-side personal data on the static sites.

## Attackers
- Anonymous internet visitor / crafted link sender (reflected/DOM XSS, open redirect).
- Public internet client of the TensorDojo API (abuse, DoS, CORS misuse, info leak).
- Malicious pull-request author or compromised dependency (CI and supply chain).

## Existing controls
- Portfolio CSP `script-src 'self' 'sha256-…'`, `object-src 'none'`, `frame-ancestors 'none'`, HSTS, nosniff.
- TensorDojo `vercel.json` headers (minimal CSP, HSTS, XFO, nosniff, COOP); API sets its own headers, disables `x-powered-by`, limits body size, method allow-list, generic 500s.
- SoftEng workflows declare `permissions:`; `npm audit --audit-level=high` in CI.
- pnpm `--frozen-lockfile` (portfolio, TensorDojo).

## Security invariants
- **XSS (CWE-79)**: React escaping is the default. `dangerouslySetInnerHTML` is allowed only for trusted, build-time content: TensorDojo `components/lesson/MathCode.tsx` (KaTeX/highlight output of lesson source) and `components/ui/chart.tsx` (CSS from chart config), SoftEng `app/layout.tsx` theme-boot script and `app/page.tsx` JSON-LD. Nothing derived from URL, hash, query, `localStorage` or postMessage may reach these sinks, `innerHTML`, `href`/`src` with `javascript:` or `eval`.
- **Security headers / clickjacking (CWE-693, CWE-1021)**: every deployed origin sends CSP, HSTS, nosniff, frame protection and Referrer-Policy. GitHub Pages (SoftEng) cannot set response headers — a gap to report, mitigated only by `<meta>` CSP.
- **Open redirect (CWE-601)**: Vercel rewrites and SoftEng legacy redirect stubs target only fixed internal paths.
- **Service worker (CWE-524)**: `sw.js` caches only same-origin GET responses within its base path and never caches cross-origin or error responses.
- **API hardening (CWE-942, CWE-770)**: production CORS never reflects arbitrary origins or `*` with credentials; rate limiting keys on the proxy-derived IP with `trust proxy` matching the real hop count; errors leak no stack or env.
- **Secrets (CWE-798)**: no tokens or `DATABASE_URL` values in the repo or the client bundle (`VITE_`/`NEXT_PUBLIC_` vars are public).
- **CI / supply chain (CWE-829, CWE-1395)**: workflows use least-privilege `permissions`, never run untrusted PR code with secrets (`pull_request_target`), never interpolate `${{ github.event.* }}` into `run:`; lockfiles are committed; dependencies with known CVEs are reported.

## Out of scope / accepted risk
- Nothing ruled out by the user. `TensorDojo/.migration-backup` is not deployed (from the code, not the user).

## Open questions
- Where exactly the TensorDojo API is hosted and which origin `CORS_ORIGIN` holds in production.
