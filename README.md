# Aurelia Roasters on Render

This is a standalone React storefront with a Node 24 server and PostgreSQL. It includes the photographs, fonts via npm, five-second hero rotation, menu, cart, origin explorer, reservations and newsletter signup.

## Deploy from GitHub

1. Unzip the package. Create an empty private repository at https://github.com/new.
2. Upload the extracted files and the entire public folder. Commit them together. Make sure render.yaml, package.json and package-lock.json appear at the top level, outside any enclosing folder. Do not upload the ZIP itself.
3. Open https://dashboard.render.com and choose New → Blueprint. Connect GitHub and select that repository. Leave the Blueprint path set to render.yaml.
4. Review both resources before deploying. The file requests one free Node web service and one free PostgreSQL database in Singapore. Render supplies DATABASE_URL over its private network. No database password belongs in GitHub.
5. Apply the Blueprint. When the service is live, open the address Render assigns. The requested service name is aureliaroasters. Availability determines the final URL. Visit /healthz on that address to check database connectivity.
6. Review the menu, sample Bengaluru location, hours, prices and tasting capacity before promoting the new URL. The existing site and its database remain separate. No previous orders, bookings or subscribers are imported.

## Database lifetime

Free Render PostgreSQL expires after 30 days. Export your data and upgrade or migrate before expiry. Free web services can sleep when idle. Check https://render.com/docs/free before launching.

For a longer-lived external PostgreSQL database, create a Node Web Service directly from the repo instead of using the Blueprint. Select the free web plan, use npm ci --include=dev && npm run build as the build command, npm start as the start command, and /healthz as the health check. Set DATABASE_URL privately in the Render dashboard to the provider's PostgreSQL connection string with its required TLS settings. The database user must be able to create tables and indexes. Never use local file storage for live bookings.

## Local check

Use Node 24. Run these commands from the extracted directory.

    npm ci --include=dev
    npm run build
    npm test
    npm start

Visit http://localhost:3000. For local development without DATABASE_URL, the app uses a PostgreSQL-compatible PGlite database in local-data. Tests use an isolated in-memory database. Rebuild after editing the frontend.

## Operations

The server creates requests and tasting_slots on startup. The requests table stores pickup orders, reservations and newsletter contacts. Keep database access private. Staff can use a trusted PostgreSQL client or the database console to review entries.

    SELECT created_at, upper(left(id, 8)) AS reference, kind, contact, details
    FROM requests ORDER BY created_at DESC LIMIT 50;

Orders are pay-at-pickup. Confirmations appear on screen. No payment processing, email delivery or staff notifications are connected. Each tasting slot allows six guests across all bookings. Dates use India time. Edit catalog.js for the menu and bag prices, page.jsx for venue copy, and globals.css for styling.

Render reference: https://render.com/docs/blueprint-spec
