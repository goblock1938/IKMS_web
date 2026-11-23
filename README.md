# IKMS Web

Next.js web app with same-origin REST endpoints and in-memory server data.
It does not use Supabase or a database.

## Local setup

1. Copy `.env.example` to `.env.local`. Set `ADMIN_PASSWORD` to a strong
   password and `JWT_SECRET` to a random value of at least 32 characters.
   Generate the secret with `openssl rand -hex 32`.
2. Run `npm run dev`, then sign in at `/login` using only `ADMIN_PASSWORD`.
   The API sets a signed, HTTP-only cookie; it does not depend on in-memory
   accounts or sessions.

For hosted previews, configure `ADMIN_PASSWORD` and `JWT_SECRET` in the
deployment provider's **Preview** environment, then redeploy. Keep the same
`JWT_SECRET` across instances serving that preview so each can verify the
cookie.

This is a shared admin password: anyone who knows it gets admin access. It
does not provide separate petugas or pelanggan logins.

   Admins can also add a workshop with `POST /api/workshops`:

   ```json
   {
     "name": "Bengkel Surabaya",
     "vehicleType": "motor",
     "district": "Tegalsari",
     "city": "Surabaya",
     "latitude": -7.27,
     "longitude": 112.74,
     "memberIds": []
   }
   ```

   Add a sensor tube with `POST /api/sensors/tubes` and body
   `{"tubeCode":"T1","location":"Surabaya"}`.

There is no public signup endpoint. **All data, including users, reports,
settings, and sessions, is held only in server memory and will be lost when the
server restarts.** Multiple server instances will not share the data. This
matches the temporary REST data pattern in `../NamiraIT1938`; use a persistent
backend if data must survive restarts or deployments. Do not commit `.env.local`
or send real passwords or setup keys over an untrusted connection.

## REST endpoints

| Method | Path | Access |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Public; accepts `{ "password": "..." }`, sets signed HTTP-only cookie |
| `GET` | `/api/auth/session` | Signed-in user |
| `POST` | `/api/auth/logout` | Signed-in session |
| `GET` | `/api/dashboard` | Signed-in user; pelanggan receives aggregate-only data |
| `GET`, `POST` | `/api/workshops` | Admin or petugas (POST is admin-only) |
| `POST` | `/api/reports` | Admin or assigned petugas |
| `GET`, `PUT` | `/api/settings` | Admin |
| `POST` | `/api/sensors/tubes` | Admin |
| `POST` | `/api/sensors/readings` | ESP32/service using `x-api-key` |
