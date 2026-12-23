# Kyora IQ

![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Queue_and_Cache-DC382D?logo=redis&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?logo=stripe&logoColor=white)

**Kyora IQ** is a full-stack consultant booking platform built with NestJS, TypeORM, EJS, Bootstrap, and PostgreSQL. It connects clients with consultants, manages bookings and payments, supports role-based administration, and provides automated notifications and booking reminders.

The repository includes both a REST-style API and server-rendered administration pages.

## Highlights

- Role-based accounts for **clients**, **consultants**, and **administrators**
- Local, JWT, Firebase, and Google OAuth authentication
- Consultant profiles, services, categories, skills, rates, and verification workflows
- Booking lifecycle management, including booking history and completion
- Stripe payments, payment records, subscriptions, refunds, and webhook handling
- Promo-code creation and validation
- Consultant reviews and ratings
- Dispute submission, attachments, review, and resolution
- Live and upcoming workshop discovery and registration
- Admin dashboard with users, payments, disputes, bookings, workshops, and configuration
- Redis and BullMQ background jobs for email and booking reminders
- Email verification and password reset through SMTP and EJS templates
- CSRF protection, request throttling, validation, serialization, and global exception handling
- Pagination and multi-language UI support

## System Overview

```mermaid
flowchart LR
    Client["Client / Mobile / Web"] --> API["NestJS REST API"]
    Admin["Admin Browser"] --> SSR["EJS Admin Interface"]

    API --> Auth["Authentication"]
    API --> Users["Users & Consultants"]
    API --> Catalog["Categories & Services"]
    API --> Booking["Bookings"]
    API --> Payment["Payments & Stripe"]
    API --> Reviews["Reviews"]
    API --> Support["Disputes & Notifications"]

    SSR --> AdminApp["Admin Controllers"]
    AdminApp --> Booking
    AdminApp --> Users
    AdminApp --> Support

    Booking --> PostgreSQL["PostgreSQL"]
    Users --> PostgreSQL
    Payment --> PostgreSQL
    Reviews --> PostgreSQL
    Support --> PostgreSQL

    Auth --> Redis["Redis"]
    API --> BullMQ["BullMQ Workers"]
    BullMQ --> Redis
    BullMQ --> SMTP["SMTP Email"]

    Payment --> Stripe["Stripe"]
    Auth --> Firebase["Firebase"]
    Auth --> Google["Google OAuth"]
```

## Technology Stack

### Backend

- **NestJS 11** - application framework and dependency injection
- **TypeScript** - primary application language
- **TypeORM** - PostgreSQL entity and migration management
- **Passport** - local and JWT authentication strategies
- **JWT** - API authentication
- **BullMQ** - background job processing
- **Redis** - queue storage and verification-token storage
- **Winston** - application logging
- **Swagger** - API metadata support

### Frontend and Administration

- **EJS** - server-rendered views
- **Express layouts** - shared page layouts
- **Bootstrap 5** - responsive UI components
- **SCSS** - application styling
- **Webpack** - asset bundling and production builds
- **ApexCharts, Chart.js, DataTables, Flatpickr, and other UI libraries**

### External Integrations

- **PostgreSQL** - primary relational database
- **Stripe** - checkout, subscriptions, webhooks, and payment status
- **Firebase Admin** - Firebase authentication support
- **Google OAuth** - social sign-in
- **Nodemailer** - transactional email
- **Redis** - jobs and cache-backed workflows

## Core Modules

| Module | Responsibilities |
|---|---|
| Auth | Registration, login, logout, password reset, email verification, Firebase login |
| Users | Client and consultant profiles, blocking, account updates, consultant rates |
| Bookings | Creation, history, status updates, completion, invoice data, reminders |
| Categories | Consultation categories and category listings |
| Payments | Payment records and booking payment processing |
| Stripe | Checkout and webhook integration |
| Subscriptions | Client subscription lifecycle |
| Promo Codes | Promotional discounts and usage limits |
| Reviews | Consultant ratings and review moderation |
| Workshops | Workshop scheduling, listings, registration, and administration |
| Disputes | Dispute creation, attachments, review, and resolution |
| Notifications | In-app notifications for users |
| Platform Config | Runtime platform configuration managed by administrators |

## Main Application Areas

### Client API

- Registration and authentication
- Profile and profile-picture management
- Consultant discovery and consultant details
- Booking creation and history
- Payment processing
- Promo codes
- Reviews
- Disputes
- Workshops
- Notifications
- Subscriptions

### Consultant API

- Consultant profile management
- Wallet balance and earnings
- Booking activity and completion
- Reviews and average ratings
- Account verification data

### Admin Interface

- Dashboard overview
- Client and consultant management
- Consultant approval and rejection
- Consultant rate management
- Booking and payment administration
- Dispute management
- Workshop management
- Promo-code management
- Review moderation
- Platform configuration

## API and Admin Routes

Public and application routes include:

| Route | Purpose |
|---|---|
| `GET /` | API welcome response |
| `GET /health-check` | Health check |
| `GET /api/clients/home` | Client dashboard data |
| `GET /api/consultants/home` | Consultant dashboard data |
| `GET /api/auth/*` | Authentication and account recovery |
| `GET|POST|PATCH|DELETE /api/users/*` | User and consultant operations |
| `GET|POST|PATCH|DELETE /api/bookings/*` | Booking operations |
| `GET|POST|PATCH|DELETE /api/disputes/*` | Dispute operations |
| `GET|POST|PATCH|DELETE /api/reviews/*` | Review operations |
| `GET|POST /api/payments/*` | Payment operations |
| `GET|POST|DELETE /api/subscriptions/*` | Subscription operations |
| `GET /api/categories/*` | Category listings |
| `GET /api/workshops/*` | Workshop listings |
| `POST /api/stripe/webhook` | Stripe webhook receiver |
| `GET /admin` | Admin entry point |
| `/admin/dashboard` | Server-rendered admin dashboard |
| `/admin/users/*` | User and consultant administration |
| `/admin/bookings/*` | Booking administration |
| `/admin/disputes/*` | Dispute administration |
| `/admin/reviews/*` | Review administration |
| `/admin/workshops/*` | Workshop administration |
| `/admin/promo-codes/*` | Promo-code administration |
| `/admin/platform-configs/*` | Platform configuration |

Routes are finalized by each module's controller and may require a role-specific guard or JWT authentication.

## Project Structure

```text
kyora-iq/
├── src/
│   ├── assets/          # Email templates, fonts, images, JavaScript, SCSS
│   ├── common/          # Guards, interceptors, filters, middleware, services
│   ├── config/          # Application, database, and Passport configuration
│   ├── database/        # TypeORM data source and migrations
│   ├── modules/         # Domain modules, controllers, entities, and DTOs
│   ├── utils/           # Logging and shared utility functions
│   └── main.ts          # NestJS bootstrap and Express/EJS setup
├── views/               # EJS layouts, partials, admin pages, and modals
├── public/              # Compiled static assets
├── test/                # Jest end-to-end test configuration
├── dbdiagram.dbml       # Database design documentation
├── webpack.config.js    # Frontend asset build configuration
└── package.json         # Scripts and dependencies
```

## Prerequisites

Install the following before running the project:

- **Node.js 20 or newer**
- **Yarn** (recommended because the repository includes `yarn.lock`)
- **PostgreSQL**
- **Redis**
- **SMTP email account**
- **Stripe account**
- **Firebase project** for Firebase authentication
- **Google OAuth credentials** for Google sign-in

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/WASIM63/kyora-iq.git
cd kyora-iq
```

### 2. Install dependencies

```bash
yarn install
```

The repository also contains `package-lock.json`, but Yarn is the package manager used by the scripts.

### 3. Configure the environment

Create the local environment file from the provided template:

```bash
Copy-Item .env.copy .env
```

On macOS or Linux:

```bash
cp .env.copy .env
```

Update `.env` with your real local values:

```dotenv
APP_NAME=Kyora IQ
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost
PORT=3000

DB_CONNECTION=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_database_password
DB_DATABASE=kyora_db

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
SESSION_SECRET=your_secure_session_secret
X_API_KEY=your_internal_api_key

REDIS_URL=redis://localhost:6379

SMTP_EMAIL=your_email@example.com
SMTP_PASS=your_smtp_password
ADMIN_EMAIL=admin@example.com

CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret
CALLBACK_URL=http://localhost:3000/api/auth/google-callback

FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your_firebase_service_account@example.com
FIREBASE_PROJECT_ID=your_firebase_project_id

STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

Never commit real secrets. `.env` is ignored by Git.

### 4. Create the PostgreSQL database

```sql
CREATE DATABASE kyora_db;
```

### 5. Run migrations

```bash
yarn migration:run
```

TypeORM migrations are loaded from `src/database/migrations`.

### 6. Start Redis

Run Redis locally or provide a reachable `REDIS_URL`. Redis is required for BullMQ jobs and email verification-token storage.

### 7. Start the development server

```bash
yarn start:dev
```

This command runs:

- the NestJS development server with file watching
- the webpack asset watcher

Open:

- API root: **http://localhost:3000**
- Health check: **http://localhost:3000/health-check**
- Admin login: **http://localhost:3000/admin/login**

## Running and Building

| Command | Description |
|---|---|
| `yarn start` | Start the NestJS application |
| `yarn start:dev` | Run API and asset watchers in development |
| `yarn start:debug` | Start in debug/watch mode |
| `yarn start:prod` | Build assets and start compiled production output |
| `yarn build` | Build frontend assets and the NestJS application |
| `yarn build:assets` | Build production frontend assets |
| `yarn build:assets:dev` | Watch and build frontend assets |
| `yarn browser-sync` | Run BrowserSync against the local server |

## Database Operations

| Command | Description |
|---|---|
| `yarn migration:generate --name MigrationName` | Generate a migration from entity changes |
| `yarn migration:run` | Apply pending migrations |
| `yarn migration:revert` | Revert the latest migration |
| `yarn migration:create` | Create a migration from the configured script |

Before applying changes:

1. Review the generated migration.
2. Back up the database.
3. Confirm the migration includes only the intended schema changes.

The repository also includes `dbdiagram.dbml` as a visual database design reference.

## Testing and Quality

```bash
# Run unit tests
yarn test

# Run tests in watch mode
yarn test:watch

# Generate coverage
yarn test:cov

# Run end-to-end tests
yarn test:e2e

# Format source and test TypeScript
yarn format

# Run ESLint
yarn lint
```

The test suite currently includes Jest and Supertest setup. Database and external-service configuration may be required for integration and end-to-end tests.

## Background Jobs

BullMQ processors run inside the NestJS application for:

- Email verification
- Password-reset email delivery
- Booking cart reminders at 30 minutes, 6 hours, and 24 hours
- Promotional follow-up emails
- In-app booking reminder notifications

Each processor requires the Redis connection defined by `REDIS_URL`.

## Security Considerations

- JWT and role-specific guards protect protected endpoints
- Session secrets and JWT secrets should be unique in each environment
- CSRF middleware protects admin requests
- Request validation strips unknown fields and rejects malformed payloads
- Global throttling limits requests
- Passwords and sensitive credentials must not be committed
- Stripe webhook signatures should be validated with `STRIPE_WEBHOOK_SECRET`
- Firebase and OAuth credentials should be restricted to the approved application origins
- Production sessions should use secure cookie settings

## Deployment Notes

For production:

1. Set `APP_ENV=production`.
2. Set `APP_URL` to the public HTTPS origin.
3. Build the application with `yarn build`.
4. Use PostgreSQL and Redis managed by your hosting provider.
5. Run migrations before or as part of application deployment.
6. Configure Stripe webhook delivery to `/api/stripe/webhook`.
7. Configure SMTP, Firebase, and Google OAuth production credentials.
8. Start the application with `node dist/main`.
9. Serve compiled assets and configure HTTPS at the reverse proxy or platform level.

## Known Project Status

Kyora IQ is an active application repository. The database design includes some planned areas such as payouts, chat, subscriptions, notifications, and journey automation; the implementation and schema should be checked module by module before production deployment.

## Contributing

Contributions are welcome. For focused changes:

1. Fork the repository.
2. Create a feature branch.
3. Follow the existing NestJS module and DTO patterns.
4. Add or update migrations for schema changes.
5. Add focused Jest coverage for new behavior.
6. Run formatting and tests before opening a pull request.

## License

This project is marked **UNLICENSED** in `package.json`. All rights are reserved unless a license is explicitly added to the repository.

## Author

Built and maintained by **Wasim Akram Mallick**.