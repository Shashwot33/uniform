# Uniform World — Institutional Uniform Platform

Next.js storefront and FastAPI service for schools, colleges and hospitals in Nepal.

## Local development

Run the Next.js frontend by itself with Node.js 22 or newer.

```sh
npm ci --prefix web
npm run dev
```

Open `http://127.0.0.1:3000`. On the homepage, use **Explore more** to open the garment builder and shop. The AR room is a simulated fitting-room preview.

## Local checkout

- Cash-on-delivery orders are saved in the server's private `.uniform-orders` directory. Set `SHOP_ORDER_DIR` to a persistent private volume when deploying. Without email settings, enquiries are saved in its `enquiries` subdirectory.
- eSewa uses the official test merchant and verifies transaction status against eSewa before marking payment complete.
- Put `KHALTI_SANDBOX_SECRET` and `SHOP_ORIGIN` in `web/.env.local` to enable Khalti sandbox. Use the merchant key from the Khalti test dashboard. `SHOP_ORIGIN` is the storefront URL used for callbacks. Wallets use sandbox credentials and endpoints.
- The school crests are fictional examples, and catalog pricing is sample pricing.

To run the frontend with FastAPI and its supporting services:

```sh
cp .env.example .env
docker compose up --build
```

The web app is at `http://localhost:3000`, API docs at `http://localhost:8000/docs`, and MinIO at `http://localhost:9001`.

## Launch controls

- Configure real PostgreSQL/Redis, private S3/R2 storage, HTTPS reverse proxy, provider credentials, and non-development secrets.
- Implement the configured try-on adapter using only short-lived signed URLs. Never make uploaded child photos public or use them for training.
- Deploy the expiry worker and physically delete input/result objects before deleting their records after 24 hours.
- Verify eSewa/Khalti callbacks server-side, rotate refresh tokens, and add Alembic revision files before accepting real payments.
- Optimize GLBs with `gltf-transform optimize --compress meshopt`; reject processed output above 3 MB.
