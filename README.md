# Indar Gupta | Portfolio

A responsive, terminal-inspired developer portfolio built with React, Vite, Express, and MongoDB. The original dark palette, green accent, animated role text, and profile-photo flip remain part of the design.

## Portfolio sections and features

### Public site (`/`)

- **Hero:** animated name and role rotation, availability note, short introduction, profile photo that flips between two views, and GitHub, LinkedIn, and email links. Missing photos fall back to initials.
- **Skills:** tags loaded from the profile record.
- **Projects:** responsive cards with descriptions, technology tags, and optional live and GitHub links.
- **Certificates:** certificate cards with issuer and date, optional image preview, and a text-list fallback for older profile records.
- **Contact:** validated name, email, and message form; submissions are stored for the admin to review.
- **Navigation and footer:** in-page links, keyboard skip link, and a link to the admin page.

### Admin (`/admin`)

- Password login using the server's `ADMIN_PASSWORD`; the returned token is kept in browser local storage until logout.
- Edit profile details, rotating roles, photos, contact and social links, skills, and legacy certificate text.
- Add, edit, and delete projects and certificate records, including certificate issuer, date, and image.
- Review contact messages and their submission times.

### API and data

The Express API exposes public reads for profile, projects, and certificates, and public contact submissions. Profile, project, and certificate changes, plus message reads, require an admin token. MongoDB stores profile, project, certificate, and message records. `server/seed.js` adds starter resume data only when the corresponding collections are empty.

## Run locally

Needs Node 18+ and MongoDB (local or MongoDB Atlas).

```bash
npm run install-all
# Configure server/.env with MONGO_URI, JWT_SECRET, and ADMIN_PASSWORD
npm run seed
npm run dev
```

- Site: http://localhost:5173
- Admin: http://localhost:5173/admin
- API: http://localhost:5000

Copy profile images to `client/public/` as `hacker.jpg` and `professional.jpg`, or set the image paths from the admin page. `client/.env.example` documents the optional `VITE_API_URL` frontend setting. Keep `.env` files private and use unique production credentials.

## Project map

```text
client/  React/Vite site, admin, API client, and responsive styles
server/  Express app, MongoDB models, API routes, and seed data
```

## Deploy

The repository includes `render.yaml` for the Express API on Render's free compute plan. Create a private Git repository and connect it to Render, then create a Blueprint from that repository. Render asks for `MONGO_URI`, `ADMIN_PASSWORD`, and `CLIENT_URL`; use the Atlas connection string, a new strong admin password, and the Vercel production URL. Render generates `JWT_SECRET` for the service. Keep all secrets in provider settings, never in source files. Free web services may sleep when idle and take a little longer to respond after a quiet period.

For Vercel, import the same repository as a separate project and set its root directory to `client`. Vercel detects Vite and uses `npm run build` with `dist` as the output. Add `VITE_API_URL` as the Render service URL (for example, `https://indar-portfolio-api.onrender.com`), then redeploy. Update Render's `CLIENT_URL` to the Vercel production URL and redeploy the API so browser requests are allowed from the live site. The existing `client/vercel.json` handles client-side routes.

Before the API can connect, add the Render service's outbound IP ranges to the Atlas project's IP Access List. Render shows the ranges on the service page under **Connect → Outbound**; use the service's assigned ranges rather than opening database access to every IP. Run `npm run seed --prefix server` once with the production database connection if you want the included starter profile, projects, and certificates. The API has no `/api/health` route; the Blueprint checks its root response at `/`.

The Vercel and Render dashboards need access to a Git provider account. `.gitignore` excludes environment files, dependencies, generated builds, and local Vercel metadata. Never commit `.env` files or paste secrets into chat.
