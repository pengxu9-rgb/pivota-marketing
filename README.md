This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Brand System

The portal uses Pivota Brand Kit v2.0 in `public/pivota-brand/`. The header and footer use the ink wordmark. The media kit serves the original 2048 px ink and white PNGs from `public/pivota-brand/wordmarks/`. Product logos for light and dark backgrounds live in `public/merchpaz/` and `public/agenpaz/`.

## IndexNow

Each deploy tells IndexNow search engines (Bing, Yandex, Seznam, Naver and others; not Google) which pages changed. `deploy-cloud-run.yml` saves the live `sitemap.xml` before deploying, and after deploying runs `scripts/indexnow.mjs`, which submits only URLs that are new, whose `lastmod` changed, or that were removed. Keep `lastmod` accurate in `src/app/sitemap.ts` (and `updated` in blog front matter): that is what decides what gets submitted. The step never fails a deploy. When a route changes twice on the same day, set its revision in `src/app/sitemap.ts` to the precise UTC time of the later content change (for example, `2026-12-26T15:07:02Z`). Keep that value fixed until the content changes again. Blog front matter is day-only. Use a one-off URL submission for a same-day blog update or if a failed notification needs to be retried.

- The key is public by design and lives in `public/<key>.txt`, where `<key>` is 32 lowercase hex characters (served at `https://pivota.cc/<key>.txt`). Keep exactly one such file.
- One-off submission: `node scripts/indexnow.mjs urls https://pivota.cc/page …` (add `--dry-run` to preview).
- Tests: `node --test scripts/indexnow.test.mjs` (also run by `build.yml` on every PR).

## Discovery and partner activation

[Set up automatic weekly collection](docs/weekly-reporting.md) on the private reporting host. [Run the offline report](docs/partner-report.md) to compare named and unbranded search results, AI citations, seven-day portal activation and reviewed channel inquiries. Use the [baseline comparison](docs/partner-report.md#compare-the-baseline-with-weeks-two-and-four) to check changes after two and four weeks. Run `node --test scripts/*.test.mjs tests/*.test.mjs` to test the reporting rules and public guides offline.
