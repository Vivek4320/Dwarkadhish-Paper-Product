# Backend operations setup

The backend creates and migrates its PostgreSQL tables on first use. Deploy the code, then configure the provider settings below before relying on those integrations in production.

## Payments and order lifecycle

1. Checkout creates a local `pending` order before opening Razorpay Checkout. Amounts are recalculated from the page option, quantity, shipping fee, and an active coupon on the server.
2. The browser verification route checks Razorpay's signature and payment record, then changes the order to `paid`. The webhook at `/api/razorpay/webhook` is the recovery path if the customer closes the browser after payment.
3. In Razorpay Dashboard, register `https://<your-domain>/api/razorpay/webhook` and subscribe to `payment.captured` and `refund.processed`. Use the webhook secret in `RAZORPAY_WEBHOOK_SECRET`. Razorpay signs the raw request body; the route verifies it and stores event IDs to ignore retries.
4. This repository still deliberately accepts Razorpay **test-mode keys only**. Live payment rollout requires a separate reviewed configuration change.

Refund requests use Razorpay's `X-Refund-Idempotency` header. A refund can remain pending until Razorpay sends `refund.processed`; order totals update after that event.

## Inventory, coupons, and admin

Open `/admin/operations` after signing in. Inventory is keyed by notebook page count. A page count with no inventory row is treated as untracked; once a row exists, checkout reserves available units and captured orders decrement stock. Pending reservations expire after 30 minutes and are released when another checkout starts. Coupon fixed discounts are rupee amounts, stored internally in paise. Coupon usage is recorded after payment capture.

Order fulfillment moves through `pending → paid → processing → shipped → delivered`. Add a tracking number to notify the customer and move a processing order to shipped. Admin changes, refunds, coupon edits, inventory edits, and tracking changes are recorded in `audit_logs`.

## Email and customer notifications

Set `RESEND_API_KEY` and `ORDER_EMAIL_FROM` to enable order confirmation, shipment, status, and refund emails. The sender address must be verified with Resend. Without these values, the app does not send email.

## Customer image storage

Configure the private Neon Object Storage bucket in Vercel and local `.env.local`:

- `AWS_ENDPOINT_URL_S3`: the branch S3 endpoint from Neon.
- `AWS_REGION`: the matching Neon project region.
- `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`: a Neon credential with `storage:read` and `storage:write` scopes.
- `NEON_STORAGE_BUCKET`: the existing private bucket name.

Keep the bucket private. Credentials are used only on the server and must never be exposed to browser code. Customer originals are stored under `customer-photos/` when checkout is created. The composed print spread (back cover + spine + front cover, including the template artwork and branding) is stored under `images/` when an admin clicks **Save Final Image** on an order. PostgreSQL stores the photo owner and object key; the app serves the bytes through the authenticated `/api/photos/<id>` route. Local development can use PostgreSQL `bytea` when object-storage variables are absent; production requires the Neon storage variables.

## Backups

The GitHub Actions workflow `.github/workflows/database-backup.yml` runs daily at 02:17 UTC and can be started manually. The companion `.github/workflows/database-restore-check.yml` restores the newest dump into a temporary PostgreSQL service weekly and checks for the orders table. Add these GitHub Actions repository secrets:

- `DATABASE_URL`
- `OBJECT_STORAGE_ENDPOINT`
- `OBJECT_STORAGE_BUCKET`
- `OBJECT_STORAGE_ACCESS_KEY`
- `OBJECT_STORAGE_SECRET_KEY`

It writes a compressed `pg_dump` in custom format and uploads it to `database-backups/` in the configured S3-compatible bucket. Runs with missing secrets skip and print a warning. Configure a bucket lifecycle/retention policy and check both scheduled workflows in GitHub Actions. Also enable the database provider's managed backups/PITR where available.

## Monitoring, rate limits, and tests

`/api/health` reports database readiness and whether optional integrations are configured. `ERROR_REPORTING_WEBHOOK_URL` receives JSON reports for unhandled Next.js request errors and explicitly reported integration failures. Connect it to a private error-ingestion endpoint; do not point it at a public URL.

Checkout, payment verification, coupon validation, photo upload, and admin login use PostgreSQL-backed rate limits. `npm run test:backend` runs the built-in Node test suite for order transitions and coupon arithmetic. GitHub Actions runs those tests and ESLint on pushes and pull requests to `main`.

## Admin order push notifications

The admin dashboard can send Web Push alerts to devices that opt in. Configure these environment variables in the deployment and local `.env.local`:

- `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`: generate with `npx web-push generate-vapid-keys`. Keep the private key server-only; never commit it or expose it to client code.
- `VAPID_SUBJECT`: a contact URI such as `mailto:admin@your-domain.com`.

After deploying over HTTPS, sign in to `/admin` on each PC or phone and press **Enable notifications**, then allow the browser prompt. New paid-order alerts are sent after payment verification and open the admin dashboard when tapped. iPhone/iPad users need iOS/iPadOS 16.4 or later and must add the site to the Home Screen before enabling Web Push. The service worker is `/sw.js`; subscriptions are stored in PostgreSQL and invalid device subscriptions are removed automatically.
