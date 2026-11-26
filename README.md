<div align="center">
  <a href="https://portfolio-kevin-gamma.vercel.app/" target="_blank">
    <img src="docs/screenshot-hero.png" alt="Screenshot of the portfolio hero: Hi, I'm Kevin, with a 3D desk setup" />
  </a>

  <h3>Kevin Haria — Developer Portfolio</h3>

  <p>Interactive 3D portfolio: experience, projects, publications and open-source work.</p>

  <p>
    <a href="https://portfolio-kevin-gamma.vercel.app/"><b>Live site</b></a> ·
    <a href="https://github.com/Kevin11-code">GitHub</a> ·
    <a href="https://linkedin.com/in/kevinharia11">LinkedIn</a>
  </p>

  <img src="https://img.shields.io/badge/-React-black?style=for-the-badge&logo=react&logoColor=white&color=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/-Three.js-black?style=for-the-badge&logo=threedotjs&logoColor=white&color=000000" alt="Three.js" />
  <img src="https://img.shields.io/badge/-Tailwind_CSS-black?style=for-the-badge&logo=tailwindcss&logoColor=white&color=06B6D4" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/-Vercel-black?style=for-the-badge&logo=vercel&logoColor=white&color=000000" alt="Vercel" />
</div>

## Sections

- **Hero**: animated 3D desktop scene.
- **About**: summary and focus areas.
- **Experience**: timeline of ARCON, VENQ and Graphity roles.
- **Technologies**: skills with icons.
- **Projects**: cards with live-demo and source links (buttons only appear when a link exists), including the merged [Kestra plugin-alibaba #9](https://github.com/kestra-io/plugin-alibaba/pull/9) contribution and ReportContest.
- **Recognition**: awards, Springer publications (with DOIs) and open-source contributions.
- **Contact**: EmailJS form with a 3D Earth.

## Tech stack

React 18 · Vite · Three.js (React Three Fiber, Drei) · Tailwind CSS · Framer Motion · EmailJS · Vercel (static site + one serverless function) · Upstash Redis.

## Editing content

All site content lives in **[`src/data/profile.json`](src/data/profile.json)**: about text, services, technologies, experiences, projects and recognition. Components read it through `src/constants/index.js`, which only maps the `icon`/`image` keys in the JSON to files exported from `src/assets/index.js`. To add an icon, export it from `src/assets/index.js` and reference its key. An unknown key fails the build on purpose.

The file is a reviewed, public subset of my private master resume, kept in sync by my own tooling. Contact details beyond email, compensation and internal notes never go here.

## Work-log API (`api/worklog.js`)

A small, token-protected inbox that lets me jot down work notes from another machine and pull them into my resume later. It is not part of the public site.

| Method | Auth (Bearer) | Purpose |
|---|---|---|
| `POST /api/worklog` | `WORKLOG_WRITE_TOKEN` | Add one note (validated schema, max 4 KB, max 200 open notes) |
| `GET /api/worklog` | `WORKLOG_READ_TOKEN` | List open notes |
| `DELETE /api/worklog?id=<id>` | `WORKLOG_READ_TOKEN` | Remove a processed note |

The write token can't read or delete notes. Tokens are compared in constant time, responses are `no-store`, and unauthorized calls get a bare `401`. Run the tests (in-memory Redis mock, no network) with `node scripts/test-worklog.mjs`.

## Running locally

Requires Node.js 18+ and npm.

```bash
git clone https://github.com/Kevin11-code/portfolio_Kevin.git
cd portfolio_Kevin
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
```

Environment variables: `.env` for local development, Vercel project settings for deployments.

| Variable | Used by |
|---|---|
| `VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID`, `VITE_APP_EMAILJS_PUBLIC_KEY` | Contact form ([EmailJS](https://www.emailjs.com/)) |
| `WORKLOG_WRITE_TOKEN`, `WORKLOG_READ_TOKEN` | Work-log API |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL`/`_TOKEN`) | Work-log storage; added automatically by Vercel's Upstash integration |

The site runs without the work-log variables; only `/api/worklog` needs them.

## Deployment

Vercel deploys every push: `master` goes to production at [portfolio-kevin-gamma.vercel.app](https://portfolio-kevin-gamma.vercel.app/), and other branches get preview URLs.

## Credits

3D models (desktop PC, planet) are used under the licenses in `public/desktop_pc/license.txt` and `public/planet/license.txt`. The layout started from the JavaScript Mastery 3D portfolio tutorial and has since been customized.
