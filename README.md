# Service Business Website Template

**Service Business Website Template** is a reusable, single-page local-service website starter adapted from a proven service-business site structure. It is designed for contractors, trades, home-service operators, property-service companies, repair businesses, and other local businesses that need a polished website with bid generation, service galleries, reviews, and simple administration.

The template keeps the original visual direction: **black, white, dark green, and grey**, a strong splash hero, a mobile hamburger menu, a persistent **Get Bid Now** call to action, two customizable service paths, credibility metrics, Google-style five-star reviews, and a contact form that supports project photo uploads.

## What Is Included

The site is organized as a configurable React and TypeScript application with a Node, Express, tRPC, Drizzle, and MySQL backend. Business-specific content is centralized in `shared/siteConfig.ts`, while admin-editable service categories and reviews can be stored in the database once the project is deployed with a `DATABASE_URL`.

| Feature | Included | Where To Customize |
|---|---:|---|
| Single-page scrolling homepage with splash hero | Yes | `shared/siteConfig.ts`, `client/src/pages/Home.tsx` |
| Two configurable service paths | Yes | `SITE_CONFIG.servicePaths` |
| Service categories with images | Yes | `SITE_CONFIG.serviceCategories` or `/admin` |
| Multi-image gallery per category | Yes | `/admin`, stored as gallery image URLs |
| Google-style 5-star reviews | Yes | `SITE_CONFIG.reviews` or `/admin` |
| Password-protected admin panel | Yes | `/admin`, `ADMIN_PASSWORD` environment variable |
| Contact and bid form | Yes | `client/src/pages/Contact.tsx` |
| Contact form photo upload | Yes | `contact.uploadPhoto`, storage environment variables |
| Mobile hamburger menu | Yes | `client/src/components/SiteLayout.tsx` |
| Navigation **Get Bid Now** button | Yes | `SITE_CONFIG.callsToAction` |
| Credibility metrics | Yes | `SITE_CONFIG.credibilityStats` |
| Social media coming soon section | Yes | `SITE_CONFIG.social` |
| Reusable local-business SEO placeholders | Yes | `client/index.html`, `SITE_CONFIG.seo` |

## Project Structure

Most client projects should only require changes to `shared/siteConfig.ts`, images, and deployment environment variables. Deeper layout or visual changes are available in the React pages and shared layout components.

| Path | Purpose |
|---|---|
| `shared/siteConfig.ts` | Central configuration for company name, contact info, service paths, categories, reviews, social links, colors, and SEO placeholders. |
| `shared/services.ts` | Backward-compatible exports for older imports; it now re-exports data from `SITE_CONFIG`. |
| `client/src/pages/Home.tsx` | Configurable splash homepage, service-path cards, category previews, credibility, reviews, and social coming-soon section. |
| `client/src/pages/ServicePath.tsx` | Generic service-path page for `/services/:slug`, using configured paths and admin-managed categories. |
| `client/src/pages/Contact.tsx` | Bid request form with name, email, phone, service interest, message, and multi-photo upload. |
| `client/src/pages/Reviews.tsx` | Public review list and customer review submission form. |
| `client/src/pages/Admin.tsx` | Password-protected review management plus service category CRUD and gallery URL management. |
| `client/src/components/SiteLayout.tsx` | Shared navigation, logo fallback, mobile menu, phone link, bid button, and footer. |
| `server/routers.ts` | tRPC backend routes for reviews, services, admin operations, contact submissions, and photo uploads. |
| `server/db.ts` | Database helper functions, seed fallbacks, and service-category persistence. |
| `drizzle/schema.ts` | Database schema for users, reviews, service categories, and contact submissions. |
| `SCAFFOLD_README.md` | Preserved framework-level documentation from the original web application scaffold. |

## Quick Start

Install dependencies and run the development server from the project root.

```bash
pnpm install
pnpm dev
```

Then open the local development URL shown in the terminal. The default admin panel is available at `/admin`. Before launching a real client site, set `ADMIN_PASSWORD` to a strong private value rather than relying on the template fallback.

## Main Customization Workflow

For a new client, start by editing `shared/siteConfig.ts`. This file should be treated as the primary configuration file for client-specific content. The homepage, shared navigation, service pages, reviews, contact information, and fallback database seed content all read from this file.

| Configuration Section | What To Change For A New Client |
|---|---|
| `company` | Company name, legal name, tagline, splash hero slogan words, description, and service-area summary. |
| `contact` | Phone number, email address, public location, and service area list. |
| `callsToAction` | Navigation button label and target links. The default primary CTA is `Get Bid Now`. |
| `brand.colors` | Black, white, dark green, grey, and surface colors. Tailwind utility classes still control most layout styling. |
| `brand.logoUrl` | Optional logo URL. If this is blank, the layout displays a text-based logo fallback. |
| `brand.heroImage` | Main splash-page background image. |
| `seo` | Browser title, description, keywords, and canonical URL placeholders. Also update `client/index.html` for static metadata. |
| `credibilityStats` | Years in business, crew size, fleet size, service-area count, certifications, or other trust markers. |
| `servicePaths` | The two main paths shown on the homepage, such as `Residential Services` and `Commercial Services`. |
| `serviceCategories` | Initial category seed data, including card image and gallery URLs. |
| `reviews` | Initial placeholder or imported review seed data. |
| `social` | Instagram and Facebook links, or keep `showComingSoon: true` until accounts are ready. |

After editing the config, review the site in a browser and confirm that the navigation, CTA labels, service-page slugs, contact details, and review cards all reflect the new client.

## Service Paths And Categories

The template assumes two main service paths because the original site pattern used two high-level business paths. Each path has its own slug and hero image. The generic route `/services/:slug` renders whichever path matches the configured slug.

A typical configuration looks like this:

```ts
servicePaths: [
  {
    id: "residential",
    slug: "residential-services",
    title: "Residential Services",
    shortTitle: "Residential",
    description: "Home-service work for homeowners and property managers.",
    cardDescription: "Repairs, remodels, maintenance, and improvements",
    heroImage: "https://example.com/residential.jpg",
    icon: "home",
  },
  {
    id: "commercial",
    slug: "commercial-services",
    title: "Commercial Services",
    shortTitle: "Commercial",
    description: "Service work for businesses, facilities, and managed properties.",
    cardDescription: "Maintenance, repairs, installations, and ongoing support",
    heroImage: "https://example.com/commercial.jpg",
    icon: "truck",
  },
]
```

Service categories can be seeded in `SITE_CONFIG.serviceCategories`, but the deployed site is intended to manage them from `/admin`. Each category supports a primary card image and multiple gallery image URLs. In the admin panel, enter one gallery URL per line.

## Admin Panel

The admin panel is available at `/admin`. It is protected by the `ADMIN_PASSWORD` environment variable. The admin dashboard includes separate tabs for **Service Categories** and **Reviews**.

| Admin Area | Supported Actions |
|---|---|
| Service Categories | Add, edit, delete, sort, hide/show, assign to a service path, set primary image, and manage multi-image gallery URLs. |
| Reviews | Add reviews, delete reviews, assign a service label, and manage the reviews shown in the public five-star section. |

When the database is connected and empty, the template seeds initial categories from `SITE_CONFIG.serviceCategories`. If no database is available, the public site can still render placeholder config content, but admin create, update, and delete operations require a database connection.

## Contact Form And Photo Uploads

The contact page supports a bid request form with project photo uploads. The client converts selected images to base64 in the browser, sends them to the backend, and the backend stores them with the storage helper before saving the returned URLs with the contact submission.

For production use, configure the storage environment variables provided by the hosting environment. If storage variables are missing, the photo upload endpoint will fail, but the template code clearly separates the upload endpoint from the public form so it can be adapted to S3, Cloudflare R2, UploadThing, or another storage provider.

## Environment Variables

Create a `.env` file based on `.env.example`. At minimum, a deployed client site should have a database URL and admin password. Storage variables are required for photo uploads.

| Variable | Required | Purpose |
|---|---:|---|
| `DATABASE_URL` | Recommended | MySQL-compatible database connection used by Drizzle for reviews, service categories, and contact submissions. |
| `ADMIN_PASSWORD` | Yes for production | Password used for `/admin`. Change this for every client. |
| `BUILT_IN_FORGE_API_URL` | Required for photo uploads | Storage service API URL used by `server/storage.ts`. |
| `BUILT_IN_FORGE_API_KEY` | Required for photo uploads | Storage service API key used by `server/storage.ts`. |
| `VITE_ANALYTICS_ENDPOINT` | Optional | Add only if you wire an analytics script into `client/index.html`. |
| `VITE_ANALYTICS_WEBSITE_ID` | Optional | Add only if your analytics provider requires a public website ID. |

## Database Setup

The schema lives in `drizzle/schema.ts`. After setting `DATABASE_URL`, run:

```bash
pnpm db:push
```

This generates and applies migrations for the configured database. Once the database exists, start the app and visit `/admin`; initial service categories will be seeded from `shared/siteConfig.ts` when the admin category list is first loaded.

## Build And Production Run

Use the following commands to verify and build the project.

```bash
pnpm check
pnpm test
pnpm build
pnpm start
```

`pnpm check` runs TypeScript validation. `pnpm test` runs the Vitest suite. `pnpm build` generates the production client and server bundles, and `pnpm start` runs the compiled server.

## New Client Launch Checklist

Before sending a client site live, complete each item in the following table. This keeps client-specific content centralized and reduces the chance that placeholder copy remains on the site.

| Step | Done When |
|---|---|
| Edit `shared/siteConfig.ts` | Company name, contact details, service paths, categories, reviews, credibility stats, and social links are client-specific. |
| Update `client/index.html` | Static title, meta description, Open Graph URL, schema name, phone, email, and service types match the client. |
| Set `ADMIN_PASSWORD` | Password is unique, private, and not committed to Git. |
| Configure `DATABASE_URL` | Admin CRUD operations persist after deployment. |
| Configure storage variables | Contact form photo uploads work in production. |
| Run `pnpm check` and `pnpm build` | TypeScript and production build pass locally. |
| Visit `/admin` | Reviews and service categories can be added, edited, and deleted. |
| Test `/contact` | Bid request submits correctly and photos upload successfully. |
| Test mobile navigation | Hamburger menu opens, service links work, and **Get Bid Now** is visible. |

## Design Notes

The default visual style is intentionally straightforward and service-business oriented. It uses dark backgrounds, high-contrast white text, muted grey cards, and dark-green action states. This gives future client sites a professional trade/service feel without requiring a full redesign for each business.

If a client needs a lighter or more branded look, begin with `SITE_CONFIG.brand.colors`, then adjust the Tailwind classes in `SiteLayout.tsx`, `Home.tsx`, and the page components. The structure is intentionally simple so that future variants can be created quickly.

## Recommended Customization Pattern

The safest way to create a new client site is to copy this repository, rename the project, update `shared/siteConfig.ts`, update static metadata, set environment variables, run the checks, and then deploy. For long-term maintainability, avoid scattering client copy directly across page components unless the layout itself needs to change.

> **Rule of thumb:** If the content is business-specific, put it in `shared/siteConfig.ts`. If the change affects how the site behaves or lays out content, update the relevant React page or backend route.
