# IKMS Web

Next.js web app with server-rendered data reads and Server Actions for
frontend mutations. It does not use Supabase or a database.

## Local setup

1. Copy `.env.example` to `.env.local`. Set `ADMIN_PASSWORD` to a strong
   password and `JWT_SECRET` to a random value of at least 32 characters.
   Generate the secret with `openssl rand -hex 32`.
2. Set `SENSOR_INGEST_API_KEY` if an external sensor device will send readings.
3. Run `npm run dev`, then sign in at `/login` using only `ADMIN_PASSWORD`.
   The server sets a signed, HTTP-only cookie; it does not depend on in-memory
   accounts or sessions.

For hosted previews, configure `ADMIN_PASSWORD` and `JWT_SECRET` in the
deployment provider's **Preview** environment, then redeploy. Keep the same
`JWT_SECRET` across instances serving that preview so each can verify the
cookie.

This is a shared admin password: anyone who knows it gets admin access. It
does not provide separate petugas or pelanggan logins.

There is no public signup endpoint. **User profiles, workshops, reports,
sensor readings, and settings are held only in server memory and will be lost
when the server restarts.** Multiple server instances will not share that data.
Login uses a signed cookie rather than a stored session. This matches the
temporary in-memory data pattern in `../NamiraIT1938`; use a persistent backend if
data must survive restarts or deployments. Do not commit `.env.local` or send
real passwords or setup keys over an untrusted connection.

## Integrasi sensor eksternal

Komunikasi internal antara antarmuka dan server memakai Server Components dan
Server Actions, bukan REST API buatan aplikasi. Endpoint
`POST /api/sensors/readings` tetap tersedia hanya untuk perangkat sensor.
Lihat [docs/API.md](docs/API.md) untuk autentikasi dan format payload sensor.
