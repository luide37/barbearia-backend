# Barbearia Premium Backend (Node + Express + Prisma + Neon + Mercado Pago)

Backend em **JavaScript** (sem TypeScript), com arquitetura por camadas:

- `routes/` → rotas HTTP
- `controllers/` → validação + HTTP fino
- `services/` → regras de negócio
- `middlewares/` → auth/roles/erro
- `utils/` → helpers (JWT, datas, slots)

## Requisitos

- Node.js **18+**
- PostgreSQL (recomendado: **Neon**)

## Variáveis de ambiente

Crie um `.env` baseado em `.env.example`.

**Importante:** não comite `.env` (já está no `.gitignore`).

## Rodar localmente

Na pasta `backend/`:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

Health:

- `GET http://localhost:3000/health`

## Deploy no Render

- **Root directory:** `backend`
- **Build command:**

```bash
npm install && npx prisma generate && npx prisma migrate deploy
```

- **Start command:**

```bash
npm start
```

Configure no Render:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET`
- `WEBHOOK_BASE_URL` (URL pública do Render)
- `FRONTEND_SUCCESS_URL`, `FRONTEND_FAILURE_URL`, `FRONTEND_PENDING_URL`

## Principais endpoints

### Auth

- `POST /api/auth/register/client`
- `POST /api/auth/register/barber`
- `POST /api/auth/login`
- `GET /api/auth/me` (JWT)

### Cliente

- `PUT /api/users/me` (JWT)
- `POST /api/appointments` (JWT CLIENT)
- `GET /api/appointments/my` (JWT CLIENT)
- `PUT /api/appointments/:id/reschedule` (JWT CLIENT)
- `PUT /api/appointments/:id/cancel` (JWT CLIENT)
- `POST /api/payments/appointments/:appointmentId/checkout` (JWT CLIENT)

### Público

- `GET /api/barbers/:barberId/availability?date=YYYY-MM-DD`
- `GET /api/barbers/:barberId/services`

### Barbeiro

- `GET/PUT /api/barbers/me/profile`
- `GET/PUT /api/barbers/me/business-hours`
- `POST/GET/DELETE /api/barbers/me/blocked-slots`
- `GET /api/barbers/me/appointments`
- `GET/PUT /api/payments/me/config`
- `POST /api/services` / `GET /api/services/my` / `PUT/DELETE /api/services/:id`

### Admin

- `GET /api/admin/users`
- `GET /api/admin/barbers`
- `GET /api/admin/appointments`
- `GET /api/admin/dashboard`

### Webhook Mercado Pago

- `POST /api/webhooks/mercadopago`

## Observação importante (secrets)

O arquivo `backend/.env` do seu projeto contém credenciais reais. **Rotacione** `JWT_SECRET` e tokens/URLs se esse arquivo for compartilhado.

