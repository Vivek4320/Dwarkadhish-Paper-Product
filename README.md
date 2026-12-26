# Dwarkadhish Paper Products

A modern e-commerce experience for designing and ordering personalized notebooks and custom stationery. Customers can explore products, personalize notebook covers, upload their own photos, and place orders through a streamlined checkout experience.

## Overview

Dwarkadhish Paper Products is a stationery and paper-products brand based in Jamnagar, Gujarat. The website brings custom notebook ordering online, combining product discovery with a simple cover-personalization journey.

## Key Features

- **Product discovery** – Browse notebooks and stationery through a responsive storefront.
- **Custom notebook design** – Personalize notebook covers with supported design categories and templates, including Classic, Nature, and Birthday themes.
- **Photo uploads** – Add personal images to supported notebook designs.
- **Live design preview** – Review the selected design before continuing to checkout.
- **Secure checkout** – Integrated Razorpay payment flow for online payments.
- **Customer authentication** – Sign-in and sign-up powered by Clerk.
- **Order processing** – Store order information and support the customer order journey.
- **Responsive experience** – Optimized layouts for desktop, tablet, and mobile devices.

## Technology Stack

| Technology                   | Purpose                                 |
| ---------------------------- | --------------------------------------- |
| Next.js 16                   | React framework and application routing |
| React 19                     | User interface                          |
| TypeScript                   | Type-safe development                   |
| Tailwind CSS 4               | Styling and responsive layouts          |
| Clerk                        | Customer authentication                 |
| Neon PostgreSQL              | Relational database                     |
| S3-compatible object storage | Customer-uploaded images and assets     |
| Razorpay                     | Online payment processing               |

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js (LTS version recommended)
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Vivek4320/Dwarkadhish-Paper-Product.git
cd Dwarkadhish-Paper-Product
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root and add the environment variables required by the services you enable.

Use `.env.example` as the reference for the required variable names and formats. Configure your own Clerk, Razorpay, database, and object-storage credentials. Optional email, error-reporting, Telegram, and browser-push integrations can be configured when needed.

**Important:** Keep all secret keys private. Never commit `.env.local` or expose secret credentials in client-side code.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command                | Description                                |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Start the local development server         |
| `npm run build`        | Create an optimized production build       |
| `npm run start`        | Run the production server                  |
| `npm run lint`         | Run ESLint                                 |
| `npm run test:backend` | Run backend rule and template-design tests |
| `npm run doctor`       | Run React Doctor                           |

## Deployment

The application can be deployed on a platform that supports Next.js, such as Vercel.

Before deploying:

1. Add the required environment variables to the hosting platform.
2. Configure the production Clerk application and allowed URLs.
3. Set the production Razorpay credentials and webhook configuration.
4. Verify the database and private object-storage connection.
5. Run a production build and test the customer journey before release.

## Project Notes

- Use the provided `.env.example` as the source of truth for environment variable names.
- Use test credentials while developing payment functionality.
- Validate image uploads and checkout behavior in both desktop and mobile views.
- Do not publish customer-uploaded images or private credentials.

## About

**Dwarkadhish Paper Products**  
Jamnagar, Gujarat, India

Website: [dwarkadhishpaper.in](https://dwarkadhishpaper.in/)

---

Made with care for personalized notebooks and stationery.
