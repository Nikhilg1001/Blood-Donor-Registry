# Blood Donor Registry Deployment

This project can be deployed globally with:

- `frontend` on Vercel
- `backend` on Render
- MySQL on Railway, Neon-compatible MySQL host, PlanetScale, Aiven, or any public MySQL provider

## What is already done

- Frontend reads the API URL from `VITE_API_BASE_URL`
- Backend reads CORS origins from `CORS_ORIGINS`
- Backend has a health check at `/api/health`
- Backend can auto-create the default admin account if it does not exist

## 1. Prepare the database

Create a production MySQL database and run:

- [`backend/config/schema.sql`](C:\Users\gnikh\OneDrive\Desktop\Blood-donor-registry\backend\config\schema.sql)

If your host does not allow `DROP DATABASE` or `CREATE DATABASE`, remove those first lines and run only the table creation statements.

## 2. Deploy the backend

Create a new web service from the `backend` folder.

Recommended settings:

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`

Set these environment variables:

- `NODE_ENV=production`
- `PORT=10000`
- `DB_HOST=your-db-host`
- `DB_PORT=3306`
- `DB_USER=your-db-user`
- `DB_PASSWORD=your-db-password`
- `DB_NAME=your-db-name`
- `JWT_SECRET=your-very-long-random-secret`
- `CORS_ORIGINS=https://your-frontend-domain.vercel.app`
- `ADMIN_NAME=Admin`
- `ADMIN_EMAIL=admin@gmail.com`
- `ADMIN_PASSWORD=choose-a-strong-admin-password`
- `ADMIN_PHONE=9999999999`
- `ADMIN_BLOOD_GROUP=O+`
- `ADMIN_AGE=30`
- `ADMIN_GENDER=Male`

After deploy, verify:

- `https://your-backend-domain/api/health`

## 3. Deploy the frontend

Create a new Vercel project from the `frontend` folder.

Framework:

- Vite

Build settings:

- Build command: `npm run build`
- Output directory: `dist`

Set this environment variable:

- `VITE_API_BASE_URL=https://your-backend-domain/api`

After deploy, your frontend should call the public backend automatically.

## 4. Update backend CORS

If your frontend domain changes, update:

- `CORS_ORIGINS`

You can also support multiple domains by separating them with commas:

- `https://your-site.vercel.app,https://www.yourdomain.com`

## 5. Optional custom domain

You can later attach:

- a custom frontend domain in Vercel
- a custom backend domain in Render

If you do that, update:

- `VITE_API_BASE_URL`
- `CORS_ORIGINS`

## 6. First login

After backend startup, the admin account is auto-created if missing.

Use:

- Email: value from `ADMIN_EMAIL`
- Password: value from `ADMIN_PASSWORD`

## 7. Local development

Backend:

- copy `backend/.env.example` to `backend/.env`
- fill in local DB values
- run `npm install`
- run `npm run dev`

Frontend:

- copy `frontend/.env.example` to `frontend/.env`
- set local API URL if needed
- run `npm install`
- run `npm run dev`
