# TileCo – B2B website for porcelain and ceramic tiles

**Live site:** [tileco-website.vercel.app](https://tileco-website.vercel.app)

![TileCo home page](docs/screenshot.jpg)

TileCo supplies porcelain and ceramic surfaces to architects, contractors
and distributors in Sweden and Northern Europe. This repository contains
the full B2B website, a private admin area and AI tools for product images.

## Features

- Product catalogue: collections, surfaces, product families, colours and formats.
- Pages for each customer group: architects, contractors and distributors.
- Technical pages and buyer guides (CE, EN 14411, slip and frost resistance).
- Two languages: English and Swedish.
- Inquiry, quote and sample request forms. Resend sends the emails.
- Private admin area with Supabase Auth. Team and content actions run on the server.
- AI image generation for application photos:
  - OpenAI image API, or
  - a local ComfyUI workflow (Stable Diffusion 1.5) at no cost.
- SEO: sitemap, robots rules and metadata for each page.

## Tech stack

| Part | Tool |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Framer Motion |
| Database and auth | Supabase (Postgres, Auth) |
| Email | Resend |
| AI images | OpenAI API, ComfyUI (local) |
| Hosting | Vercel, Vercel Analytics, Speed Insights |

## Project structure

```
app/[locale]/   public pages (collections, surfaces, guides, contact ...)
app/admin/      private admin area
app/api/        inquiry and admin API routes
lib/            products, CMS, Supabase clients, SEO, AI image providers
supabase/       SQL migrations and seed data
tools/local-ai/ ComfyUI workflow and check script
docs/           setup guide, admin and database documentation
```

## Run locally

```bash
pnpm install
cp .env.example .env.local   # add your own keys
pnpm dev
```

Without keys the public site works. The forms and the admin area need
Resend and Supabase keys. See [docs/SETUP.md](docs/SETUP.md) and
[docs/admin/SUPABASE-SETUP.md](docs/admin/SUPABASE-SETUP.md).

Security: keep `SUPABASE_SECRET_KEY` on the server only. Do not put it in
a `NEXT_PUBLIC_` variable.

## About this project

I designed and built this site for TileCo. I used AI coding assistants
(Claude, ChatGPT) to write much of the code. I wrote the specifications,
tested each change and deployed the site.

Author: [Salar Amini](https://www.linkedin.com/in/salar-amini/)
