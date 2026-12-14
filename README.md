# BMW M: The Art of Motion

An independent editorial concept experience for the BMW M4 Competition, built with Next.js, React, Tailwind CSS, GSAP, and locally hosted fonts and media.

## Requirements

- Node.js 24.x
- npm

## Local development

```bash
npm ci
npm run dev
```

Open <http://localhost:3000>. The local development server uses `http://localhost:3000` as its metadata origin unless `NEXT_PUBLIC_SITE_URL` is set.

## Production build

The production origin is `https://bmw.devarghya.in`. Set `NEXT_PUBLIC_SITE_URL` to this value in the Vercel project's **Production** environment. Copy `.env.example` to `.env.local` for local production builds.

```bash
npm run check
npm run build
npm start
```

The production server listens on port 3000 by default. Set `PORT` if the hosting platform assigns a different port. Vercel preview deployments use their generated `VERCEL_URL` and are marked `noindex`.

## Deployment

This project is configured for Vercel with Node.js 24.x. Vercel detects Next.js and the standard `npm run build` command automatically ([build settings](https://vercel.com/docs/builds/configure-a-build)). Add `bmw.devarghya.in` under the Vercel project's **Settings → Domains**, then apply the DNS records Vercel shows for that subdomain ([custom domain setup](https://vercel.com/docs/domains/set-up-custom-domain)). Set `NEXT_PUBLIC_SITE_URL=https://bmw.devarghya.in` in the **Production** environment and redeploy. Vercel provisions HTTPS after it verifies the domain's DNS records.

GitHub Actions runs linting, TypeScript checks, and a production build on pushes to `main`/`master` and on pull requests.
