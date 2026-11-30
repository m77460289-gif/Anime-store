# NIGA Store

A Persian, right-to-left e-commerce storefront for anime-related products and accessories, with a customer area, admin workspace, order operations, inventory, returns, and loyalty features.

<p align="center">
  <a href="https://m77460289-gif.github.io/Anime-store/">Live Store</a> ·
  <a href="https://m77460289-gif.github.io/Anime-store/admin/">Admin Panel</a> ·
  <a href="README.md">فارسی</a>
</p>

[![Deploy to GitHub Pages](https://github.com/m77460289-gif/Anime-store/actions/workflows/pages.yml/badge.svg)](https://github.com/m77460289-gif/Anime-store/actions/workflows/pages.yml)

## Overview

NIGA is a static web application built with HTML, CSS, and vanilla JavaScript. It uses Supabase for authentication, PostgreSQL-backed application data, and file storage. The source code is hosted on GitHub and the live static site is deployed to GitHub Pages.

The project is being developed as a maintainable, testable portfolio application. The roadmap prioritizes free-tier services and open-source tooling; free plans still have usage limits.

## Features

### Storefront and customer account
- Browse, search, filter, and sort products
- Product detail pages with price, image, and stock information
- Product variants with independent options, prices, and stock
- Shopping cart and favorites
- Supabase authentication and basic profile management
- Order submission and customer order history
- Order status and manually recorded shipment tracking details
- Return and exchange requests
- Product reviews with admin moderation
- Support messages from authenticated customers

### Admin workspace
- Product, category, pricing, discount, image, and stock management
- Order and recorded payment-status management
- Shipping methods and tracking information
- Return and exchange request management
- Coupon management
- Inventory movements and variant stock
- Sales and order reports
- Review moderation and support inbox
- Loyalty points, tiers, and marketing campaigns

## Technology

| Area | Technology |
|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Localization | Persian, RTL |
| Data client | Supabase JavaScript Client v2 |
| Authentication and database | Supabase Auth, PostgreSQL |
| File storage | Supabase Storage |
| Static hosting | GitHub Pages |
| CI/CD | GitHub Actions |
| Local audit | Node.js and repository scripts |

The current application does not require a frontend framework or an npm-based build process. The Supabase client is loaded from a CDN.

## Architecture

~~~~mermaid
flowchart TB
    User[Customer or admin browser]
    Pages[GitHub Pages\nStatic HTML / CSS / JS]
    Client[Supabase JS Client]
    Auth[Supabase Auth]
    DB[(PostgreSQL)]
    Storage[(Supabase Storage)]
    Repo[GitHub Repository]
    Actions[GitHub Actions]
    Deploy[Static deployment]

    User --> Pages
    Pages --> Client
    Client --> Auth
    Client --> DB
    Client --> Storage
    Repo --> Actions
    Actions --> Deploy
    Deploy --> Pages
~~~~

See [Architecture](docs/ARCHITECTURE.md) for component boundaries and data flows.

## Repository layout

~~~~text
.
├── .github/workflows/pages.yml
├── admin/index.html
├── assets/
│   ├── css/
│   ├── images/
│   └── js/
├── docs/
├── scripts/audit-site.mjs
├── supabase/migrations/
├── index.html
├── products.html
├── product.html
├── favorites.html
├── about.html
├── contact.html
├── CONTRIBUTING.md
└── README.md
~~~~

## Run locally

Read the [Development Guide](docs/DEVELOPMENT.md) for prerequisites and Supabase configuration.

A quick static server using Python:

~~~~bash
python -m http.server 8000 --bind 127.0.0.1
~~~~

Open http://127.0.0.1:8000. A local server does not create a database or test account; Supabase-backed features require a configured Supabase project.

## Current CI checks

On every push to main, GitHub Actions:
1. Uses Node.js 22.
2. Runs node --check on the JavaScript files.
3. Runs scripts/audit-site.mjs to validate local HTML and CSS references.
4. Runs the built-in structural regression checks with node --test.
5. Builds the static deployment directory and publishes it to GitHub Pages.

The new tests currently cover page structure, admin routing, script loading order, and selected frontend-to-database contracts. They are not business-logic unit tests, security tests, or end-to-end purchase tests. See the [Roadmap](docs/ROADMAP.md).

## Current limitations

- No online payment gateway is connected. Creating an order does not mean a bank payment was processed; payment status is recorded by the store manager.
- Automated SMS delivery is not connected. Shipment and tracking data are entered through the admin workspace.
- Return accounting updates internal order balances; it does not transfer or refund money through a bank.
- The application requires a configured Supabase project and a matching database schema.
- The repository does not yet contain a complete database bootstrap history. Only one migration is currently committed: it restricts which profile columns authenticated users can update. A fresh Supabase project cannot yet be recreated from repository migrations alone.
- Unit, integration, and browser-based tests are not yet part of the current workflow.
- GitHub and Supabase free tiers have resource and usage limits that must be monitored.

## Security

The browser uses a Supabase publishable key. It must not be confused with the privileged service_role key. Never put privileged keys, passwords, or server secrets in public files.

Database permissions, Row Level Security (RLS), and function execution privileges are the actual authorization boundary. Hiding an admin button in the UI is not a security control. See [Security](docs/SECURITY.md).

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before proposing changes. Keep changes focused and report the checks you ran.

## License

There is currently no License file in this repository. Public visibility on GitHub does not, by itself, grant permission to reuse, redistribute, or publish the code.
