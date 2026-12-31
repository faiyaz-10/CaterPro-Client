# CaterPro Frontend

<div align="center">

**A modern catering service management platform for customers, catering managers, and administrators.**

[![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-1.3-111827)](https://better-auth.com/)
[![License](https://img.shields.io/badge/license-Assignment-blue)](#)

**Repository:** [github.com/faiyaz-10/CaterPro-Client](https://github.com/faiyaz-10/CaterPro-Client)

</div>

## Table of Contents

- [Overview](#overview)
- [Project Preview](#project-preview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Backend Integration](#backend-integration)
- [Authentication and Payment](#authentication-and-payment)
- [Available Scripts](#available-scripts)
- [Application Routes](#application-routes)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)
- [Author and Repository](#author-and-repository)

## Overview

CaterPro is a Next.js catering service management frontend that connects customers with catering packages and gives catering managers and administrators role-specific workspaces.

The application supports package discovery, fixed-per-person pricing estimates, booking requests, event progress tracking, post-completion payments, notifications, reviews, issue reporting, package management, category administration, and role/user administration.

This repository contains the **frontend client**. Authentication, persistent data, authorization, booking totals, analytics, payment validation, and notifications are provided by a separate CaterPro backend API.

## Project Preview

No screenshots or screenshot assets are currently included in this repository.

To add project previews:

1. Capture representative pages such as `/`, `/packages`, `/login`, `/dashboard/customer`, `/dashboard/manager`, and `/dashboard/admin`.
2. Create a `docs/screenshots/` directory inside this frontend repository.
3. Save the images and update the placeholders below.

### Homepage

```text
Screenshot placeholder: /docs/screenshots/homepage.png
```

### Package Catalogue

```text
Screenshot placeholder: /docs/screenshots/packages.png
```

### Role Dashboard

```text
Screenshot placeholder: /docs/screenshots/dashboard.png
```

## Key Features

### Customer Features

- Browse the catering package catalogue.
- Search packages and filter by category, minimum price, and maximum price.
- Sort and paginate package results.
- View package details, menu courses, minimum guest count, fixed per-person price, and estimated totals.
- Submit booking requests with event type, event date, location, guest count, and special instructions.
- View personal booking history and booking details.
- Track event progress through the booking lifecycle.
- View payments and transactions.
- Submit reviews after paid or completed event flows, depending on backend eligibility.
- Report booking issues to administrators.
- Update profile, phone, address, and profile image values.
- Explore catering menus from the customer dashboard.

### Catering Manager Features

- View an overview with role-specific booking and payment statistics.
- Create, edit, and delete catering packages.
- Compose package menu items across appetizer, main course, side, dessert, and beverage categories.
- Publish or keep packages as drafts.
- Search and manage manager-owned packages.
- View and decide on booking requests.
- Cancel applicable bookings.
- Track event schedules and active bookings.
- Advance eligible booking progress through the implemented workflow.
- View revenue, transactions, and completed events awaiting payment.
- Update business and profile information.

### Admin Features

- View platform analytics and recent or popular data.
- Manage catering managers and customers.
- Search users and change user roles or active status.
- View all packages and package data.
- Create, edit, and delete categories.
- View all bookings with status, payment, manager, and event-date filters.
- Review and resolve reported booking issues.
- View all transactions and the platform payment ledger.
- Monitor awaiting-payment and payment-related information.

### Authentication and Account Management

- Email and password registration.
- Email and password sign-in.
- Google OAuth sign-in and sign-up through Better Auth.
- Session detection and role-based dashboard routing.
- Logout and profile-session refresh.
- A dedicated OAuth redirect/verification page.
- Safe login redirect handling through the `next` query parameter.
- Unauthorized access and unknown-dashboard states.

### Booking and Order Management

- Package-specific booking forms.
- Minimum guest validation.
- Future-date validation.
- Live estimated booking total calculation.
- Customer, manager, and admin booking views.
- Booking detail pages.
- Booking status filters and event lifecycle information.
- Manager decision and progress actions.
- Customer cancellation support where permitted by the backend.
- Review and issue-report workflows.

### Payment Management

- Customer payment and transaction views.
- SSLCommerz checkout initiation from eligible booking detail screens.
- Post-payment callback handling for success, cancellation, review, and failure states.
- Manager revenue views and completed bookings awaiting payment.
- Admin transaction ledgers.

### Dashboard and Analytics

- Role-specific dashboard navigation.
- Backend-provided dashboard metrics.
- Booking breakdown and status distribution where returned by the backend.
- Monthly revenue and popular package data for roles that receive it.
- Notifications with unread counts and read-all support.
- Loading, empty, and error-state presentation.

### Assistant and Notifications

- A floating CaterPro Assistant connected to the backend assistant API.
- Authenticated assistant conversations with live catalogue context.
- Toast notifications through Sonner.
- In-app notification feed with individual and bulk read actions.

## Technology Stack

### Frontend Framework

| Technology | Version | Purpose |
|---|---:|---|
| Next.js | `^15.5.9` | App Router, layouts, routes, static generation, and production builds |
| React | `^19.1.0` | Component and state architecture |
| TypeScript | `^5.7.3` | Strict static typing |

### Styling

| Technology | Version | Purpose |
|---|---:|---|
| Tailwind CSS | `^3.4.17` | Utility-first styling |
| PostCSS | `^8.5.2` | CSS processing |
| Autoprefixer | `^10.4.20` | Vendor-prefix generation |

The project also uses global styles and reusable CSS utilities in `src/app/globals.css`, plus Tailwind theme configuration in `tailwind.config.ts`.

### UI, Icons, and Animation

| Technology | Version | Purpose |
|---|---:|---|
| Lucide React | `^0.468.0` | Interface icons |
| Motion | `^12.23.24` | React animations and transitions |
| Sonner | `^2.0.7` | Toast notifications |

Motion is imported from `motion/react`. The shared motion primitives provide reveal, stagger, and float behavior with reduced-motion support.

### Authentication and API Communication

| Technology | Version | Purpose |
|---|---:|---|
| Better Auth React client | `^1.3.4` | Sessions, email/password authentication, social authentication, and JWT token access |
| Native `fetch` API | Browser/Next.js | Backend API communication |

No React form library or separate API client package is present. Forms use React state and native form events, and API calls are centralized in `src/lib/api.ts`.

### Configuration

- Tailwind CSS configuration: `tailwind.config.ts`
- Next.js image domains: Unsplash and Google-hosted profile images
- Strict TypeScript configuration: `tsconfig.json`

## Project Architecture

```text
client/
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── .env.example
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── globals.css
    │   ├── loading.tsx
    │   ├── error.tsx
    │   ├── not-found.tsx
    │   ├── about/
    │   ├── auth/redirect/
    │   ├── booking/[id]/
    │   ├── contact/
    │   ├── dashboard/[role]/[[...slug]]/
    │   ├── login/
    │   ├── packages/
    │   │   └── [id]/
    │   ├── register/
    │   └── unauthorized/
    ├── components/
    │   ├── assistant-widget.tsx
    │   ├── dashboard-client.tsx
    │   ├── dashboard-views.tsx
    │   ├── package-card.tsx
    │   ├── site-footer.tsx
    │   ├── site-header.tsx
    │   └── ui/
    │       ├── brand-logo.tsx
    │       ├── motion-primitives.tsx
    │       └── status-badge.tsx
    ├── lib/
    │   ├── api.ts
    │   └── auth-client.ts
    └── types/
        └── index.ts
```

### Important Files

| Path | Responsibility |
|---|---|
| `src/app/layout.tsx` | Root metadata, viewport settings, global styles, shared header, footer, motion provider, assistant, and toast provider |
| `src/app/page.tsx` | Public homepage |
| `src/app/packages/page.tsx` | Searchable, filterable, sortable package catalogue |
| `src/app/packages/[id]/page.tsx` | Package details and menu course browser |
| `src/app/booking/[id]/page.tsx` | Authenticated customer booking request flow |
| `src/app/dashboard/[role]/[[...slug]]/page.tsx` | Role-aware dashboard entry and optional nested dashboard sections |
| `src/components/dashboard-client.tsx` | Dashboard session validation, data loading, navigation, actions, and checkout |
| `src/components/dashboard-views.tsx` | Role-specific dashboard panels, bookings, reports, payments, users, categories, and profiles |
| `src/lib/api.ts` | API URL resolution, authenticated Bearer-token requests, JSON handling, and formatting helpers |
| `src/lib/auth-client.ts` | Better Auth browser client and JWT plugin setup |
| `src/types/index.ts` | Shared role, user, package, category, menu, and booking types |

## Installation and Setup

### Prerequisites

- Node.js 22 or later is recommended.
- npm.
- A running CaterPro backend with MongoDB and authentication configured.
- A browser with JavaScript enabled.

### Windows-Friendly Setup

```powershell
git clone https://github.com/faiyaz-10/CaterPro-Client.git
cd CaterPro-Client
npm install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env.local
```

Update `.env.local` as described below, then start the development server:

```powershell
npm run dev
```

Open:

```text
http://localhost:3000
```

The backend is expected locally at:

```text
http://localhost:5000/api
```

## Environment Variables

The repository includes `.env.example` with the following variables:

| Variable | Purpose | Required | Source behavior |
|---|---|---:|---|
| `NEXT_PUBLIC_API_URL` | CaterPro API base URL, including `/api` | Yes for a non-local or remote backend | Used by `src/lib/api.ts` and `src/lib/auth-client.ts`; defaults to `http://localhost:5000/api` |
| `NEXT_PUBLIC_SITE_URL` | Public frontend origin intended for deployment configuration | Optional; currently no frontend source reference was found | Include it for deployment tooling or future callback/configuration use |

### `.env.example`

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Use placeholder values only in documentation or committed examples. Never commit a real `.env.local` file.

Any SSLCommerz Store ID, Store Password, merchant keys, Better Auth secret, MongoDB URI, OAuth client secret, or Gemini API key belongs in the **backend environment configuration**, not in this frontend repository.

## Backend Integration

The frontend sends API requests through `src/lib/api.ts`.

- The API base URL is resolved from `NEXT_PUBLIC_API_URL`.
- If it is not set, it defaults to `http://localhost:5000/api`.
- Public requests use `fetch` with no-store caching.
- Authenticated requests obtain a JWT through the Better Auth client and send it as a Bearer token.
- Requests include browser credentials for session-based authentication.
- API error responses are surfaced through Sonner toasts or inline loading/error states.

The implementation communicates with backend areas for:

- Package and category discovery.
- Featured packages and categories.
- Package details and manager information.
- User profile and role data.
- Email/password and Google authentication.
- Booking creation, listing, decisions, progress, cancellation, and reporting.
- Dashboard statistics.
- Reviews.
- Notifications.
- Assistant conversations.
- Payment checkout and transaction records.
- Admin user and category management.

Backend-dependent features require the configured CaterPro API to be running. Endpoint names and authorization rules are implemented and enforced by the backend.

## Authentication and Payment

### Authentication

Authentication uses `better-auth/react` with the JWT client plugin.

Supported methods implemented in the client:

- Email/password registration.
- Email/password sign-in.
- Google OAuth sign-in and sign-up.
- Session-based route protection.
- Role validation against `customer`, `manager`, and `admin`.
- Automatic role dashboard routing.
- Bearer JWT retrieval for protected API calls.

The public registration flow creates a customer account. Catering manager provisioning is implemented in the admin dashboard, and role changes are submitted to the backend.

### SSLCommerz Payments

The frontend initiates checkout by requesting a payment URL for an eligible booking. It then redirects the browser to the URL returned by the backend.

The dashboard handles the browser payment state values:

- `success`
- `review`
- `cancelled`
- `failed` or other verification failure states

Frontend behavior includes redirect handling and toast feedback, but **all sensitive gateway credentials and transaction verification must remain in the backend**.

For a complete SSLCommerz sandbox flow:

1. Configure sandbox credentials in the backend.
2. Start and expose the backend callback/IPN routes required by the backend deployment.
3. Mark an eligible booking as Completed.
4. Start checkout from the customer booking/payment interface.
5. Complete the gateway sandbox transaction.
6. Verify that the customer dashboard and payment callback report the final result.

Do not place SSLCommerz Store Password or private credentials in frontend environment variables.

## Available Scripts

Run these from `CaterPro-Client/`.

| Script | Command | Purpose |
|---|---|---|
| Development | `npm run dev` | Start the Next.js development server |
| Production build | `npm run build` | Create an optimized Next.js production build |
| Production server | `npm run start` | Serve an existing production build |
| TypeScript check | `npm run lint` | Run `tsc --noEmit` for strict frontend type validation |

There is currently no dedicated test runner or linting package script beyond the TypeScript check.

## Application Routes

### Public Pages

| Route | Purpose |
|---|---|
| `/` | Homepage, package highlights, categories, event workflow, and assistant entry |
| `/about` | About CaterPro |
| `/contact` | Contact form |
| `/packages` | Package catalogue with filtering and pagination |
| `/packages/[id]` | Package detail and course browser |

### Authentication Pages

| Route | Purpose |
|---|---|
| `/login` | Email/password and Google sign-in |
| `/register` | Customer registration and Google sign-up |
| `/auth/redirect` | Post-OAuth session verification and role routing |
| `/unauthorized` | Unauthorized access state |

### Booking Pages

| Route | Purpose |
|---|---|
| `/booking/[id]` | Customer booking request for a selected package |

### Role Dashboard Pages

The dynamic dashboard route is:

```text
/dashboard/[role]/[[...slug]]
```

#### Customer

| Route pattern | Purpose |
|---|---|
| `/dashboard/customer` | Customer overview |
| `/dashboard/customer/packages` | Package exploration |
| `/dashboard/customer/bookings` | Customer booking list |
| `/dashboard/customer/bookings/[bookingId]` | Booking detail, progress, review, issue, and payment actions |
| `/dashboard/customer/payments` | Payment records |
| `/dashboard/customer/profile` | Profile settings |

#### Catering Manager

| Route pattern | Purpose |
|---|---|
| `/dashboard/manager` | Manager overview |
| `/dashboard/manager/packages` | Package management |
| `/dashboard/manager/bookings` | Booking requests and decisions |
| `/dashboard/manager/events` | Event schedule |
| `/dashboard/manager/payments` | Revenue and transactions |
| `/dashboard/manager/profile` | Business and profile settings |
| `/dashboard/manager/bookings/[bookingId]` | Booking detail and progress management |

#### Admin

| Route pattern | Purpose |
|---|---|
| `/dashboard/admin` | Platform overview |
| `/dashboard/admin/managers` | Manager administration |
| `/dashboard/admin/customers` | Customer administration |
| `/dashboard/admin/packages` | All packages |
| `/dashboard/admin/categories` | Category administration |
| `/dashboard/admin/bookings` | All bookings |
| `/dashboard/admin/bookings/[bookingId]` | Booking details |
| `/dashboard/admin/reports` | Reported issues |
| `/dashboard/admin/transactions` | Transaction ledger |

Other operational states include `loading.tsx`, `error.tsx`, and `not-found.tsx`.

## Security Considerations

- Keep API secrets and private credentials outside `NEXT_PUBLIC_*` variables.
- Do not store passwords, authentication secrets, SSLCommerz credentials, or OAuth secrets in this repository.
- Role checks in the dashboard improve navigation and user experience, but they do not replace backend authorization.
- Protected API requests use JWT Bearer tokens obtained through Better Auth.
- Login redirect targets are validated to avoid protocol-relative and external redirect targets.
- Backend endpoints must independently enforce authentication, role membership, package ownership, booking ownership, and payment authorization.
- Payment success must be verified by the backend; browser payment parameters must not be trusted as proof of payment.
- CORS, trusted origins, secure cookies, HTTPS, and deployed callback URLs must be configured on the backend and hosting providers.
- Keep `.env.local` ignored and rotate credentials if they are accidentally exposed.

## Future Improvements

- Add automated unit, integration, and end-to-end tests.
- Add dedicated ESLint configuration and CI workflow.
- Add Open Graph metadata and social preview images.
- Add local screenshots and a visual project preview gallery.
- Add pagination controls to role-dashboard lists where the backend supports larger datasets.
- Improve reusable API response and row typing so dashboard data has more domain-specific interfaces.
- Add offline/error recovery UI and retry controls for API failures.
- Add accessibility audits for dialogs, forms, keyboard navigation, and color contrast.
- Add internationalization and locale formatting options.

These items are suggestions only and are not currently implemented.

## Author and Repository

**Author:** [faiyaz-10](https://github.com/faiyaz-10)

**Frontend Repository:** [CaterPro-Client](https://github.com/faiyaz-10/CaterPro-Client)

CaterPro provides a focused frontend for discovering catering menus, managing event bookings, coordinating role-specific workflows, and presenting post-service payment and reporting experiences. Backend configuration and deployment are required for full application functionality.
