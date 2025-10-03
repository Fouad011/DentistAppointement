# Dentist Appointments — MERN (No Auth) + Docker

A minimal appointments manager for a dentist.
**Stack:** MongoDB, Express (Node), React (Vite, Tailwind).
**Features:** Create appointment, list/filter by date / free-text / CNI, edit reason, delete.
**No authentication** (per requirements).

---

## Features

* **Backend (Express + Mongoose)**

  * Model: `Appointment { firstName, lastName, phone, CNI, reason, date }`
  * Controllers + routes (`/api/appointments`)
  * Filters: `?date=YYYY-MM-DD`, `?q=...`, `?CNI=...`
  * Health check: `/api/health`
  * CORS configurable

* **Frontend (React + Vite + Tailwind)**

  * **Two pages:** Create | List
  * Mobile-friendly, responsive UI
  * Configurable `VITE_API_URL`

* **Docker**

  * Dockerfiles for backend & frontend
  * Compose for local dev with **Mongo in Docker** or with **MongoDB Atlas**

---

## Project Structure

```
/
├─ backend/
│  ├─ server.js
│  ├─ db.js
│  ├─ models/
│  │  └─ Appointment.js
│  ├─ controllers/
│  │  └─ appointmentController.js
│  ├─ routes/
│  │  └─ appointments.js
│  ├─ package.json
│  └─ Dockerfile
├─ frontend/
│  ├─ src/
│  │  ├─ api.js
│  │  ├─ main.jsx
│  │  ├─ App.jsx
│  │  ├─ index.css
│  │  └─ pages/
│  │     ├─ CreateAppointment.jsx
│  │     └─ AppointmentsList.jsx
│  ├─ index.html
│  ├─ tailwind.config.js
│  ├─ postcss.config.js
│  ├─ package.json
│  └─ Dockerfile
└─ docker-compose.yml
```

---

## Requirements

* **Node.js** 20.19+ (or 22.12+)  → `node -v`
* **npm**
* **MongoDB**:
  * **MongoDB Atlas** (recommended for cloud)

---

## Environment Variables

### Backend (`backend/.env`)

For **local Mongo**:

```env
PORT=4000
MONGO_URL="mongodb://localhost:27017/AppointmentDentist"
CORS_ORIGIN=http://localhost:5173
```

For **MongoDB Atlas**:

```env
PORT=4000
MONGO_URL="mongodb+srv://<USER>:<PASSWORD>@cluster.mongodb.net/AppointmentDentist?retryWrites=true&w=majority&appName=AppointmentDentist"
CORS_ORIGIN=http://localhost:5173
```


### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:4000
```

When testing from a **phone on the same Wi-Fi**, set:

* `VITE_API_URL=http://<YOUR_PC_PRIVATE_IP>:4000`
* Backend `CORS_ORIGIN=http://<YOUR_PC_PRIVATE_IP>:5173`

---

## Data Model

```js
// Appointment
{
  firstName: String (required),
  lastName : String (required),
  phone    : String,
  CNI      : String,
  reason   : String,
  date     : Date   (required), // stored in ISO/UTC
  createdAt, updatedAt
}

// Index
index({ date: 1 })
```

---

## API Reference

Base URL: `http://localhost:4000/api`

### Health

`GET /health` → `{ ok: true }`

### List Appointments

`GET /appointments?date=YYYY-MM-DD&q=freeText&CNI=XYZ`

* `date` (optional): filters by day (UTC bounds)
* `q`    (optional): searches in `firstName`, `lastName`, `phone`, `CNI`, `reason`
* `CNI`  (optional): exact/partial match on CNI

**Response:** `200` → `Appointment[]`

### Create

`POST /appointments`
Body:

```json
{
  "firstName":"Aya",
  "lastName":"Bennani",
  "phone":"+2126...",
  "CNI":"X123456",
  "reason":"Consultation",
  "date":"2025-10-05T09:30:00.000Z"
}
```

**Response:** `201` → created `Appointment`

### Update

`PUT /appointments/:id`
Body (partial):

```json
{ "reason": "Detartrage" }
```

**Response:** `200` → updated `Appointment`

### Delete

`DELETE /appointments/:id`
**Response:** `200` → `{ "ok": true }`

---

## ▶Run Locally (no Docker)

### Backend

```bash
cd backend
npm install
npm run dev    # or: npm start
# Test
curl http://localhost:4000/api/health
```

### Frontend

```bash
cd ../frontend
npm install
npm run dev
# open http://localhost:5173
```

---

## Run with Docker Compose

### Option A — Mongo inside Docker (all-in-one)

`docker-compose.yml`:

```yaml
version: "3.9"
services:
  mongo:
    image: mongo:6
    restart: unless-stopped
    ports: ["27017:27017"]
    volumes: [ "mongo_data:/data/db" ]

  backend:
    build: ./backend
    environment:
      NODE_ENV: "production"
      PORT: "4000"
      MONGO_URL: "mongodb://mongo:27017/AppointmentDentist"
      CORS_ORIGIN: "http://localhost:5173"
    ports: ["4000:4000"]
    depends_on: [ "mongo" ]
    restart: unless-stopped

  frontend:
    build:
      context: ./frontend
      args:
        VITE_API_URL: "http://localhost:4000"
    ports: ["5173:80"]           # if using Nginx serve (see Dockerfile below)
    depends_on: [ "backend" ]
    restart: unless-stopped

volumes:
  mongo_data:
```

### Option B — MongoDB Atlas (no local Mongo service)

Change `backend.environment.MONGO_URL` to your Atlas URI and **remove** the `mongo` service.

### Frontend Dockerfile (recommended: build + Nginx serve)

`frontend/Dockerfile`:

```dockerfile
# Build
FROM node:22-alpine AS build
WORKDIR /app
ARG VITE_API_URL=http://localhost:4000
ENV VITE_API_URL=$VITE_API_URL
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Serve
FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html
COPY --from=build /app/dist ./
EXPOSE 80
CMD ["nginx","-g","daemon off;"]
```

### Backend Dockerfile

`backend/Dockerfile`:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
EXPOSE 4000
CMD ["npm","start"]
```

### Compose up

```bash
docker compose up --build
# Frontend: http://localhost:5173
# API:     http://localhost:4000/api/health
```

---

## Test on Mobile (same Wi-Fi)

1. Find your PC private IP:

   * Linux: `hostname -I`
   * Windows: `ipconfig`
   * macOS: `ipconfig getifaddr en0`

2. Set:

   * `frontend/.env` → `VITE_API_URL=http://<PC_IP>:4000`
   * `backend/.env`  → `CORS_ORIGIN=http://<PC_IP>:5173`

3. Open on phone:

   * Frontend: `http://<PC_IP>:5173`
   * Health: `http://<PC_IP>:4000/api/health`

> Outside your Wi-Fi, private IPs won’t work. Use ngrok/Cloudflare Tunnel or host on a server.

---

## Quick cURL Tests

```bash
# Health
curl http://localhost:4000/api/health

# Create
curl -X POST http://localhost:4000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Aya","lastName":"Bennani","phone":"+2126","CNI":"X1","reason":"Consultation","date":"2025-10-05T09:30:00.000Z"}'

# List by date
curl "http://localhost:4000/api/appointments?date=2025-10-05"

# Search by CNI
curl "http://localhost:4000/api/appointments?CNI=X1"
```

---

## Implementation Notes

* **UTC Day Filter**: server uses UTC day bounds to avoid off-by-one issues across timezones:

  ```js
  function dayRange(yyyyMmDd) {
    const [y,m,d] = yyyyMmDd.split('-').map(Number);
    const from = new Date(Date.UTC(y, m-1, d, 0,0,0,0));
    const to   = new Date(Date.UTC(y, m-1, d, 23,59,59,999));
    return { from, to };
  }
  // GET /api/appointments?date=YYYY-MM-DD → filter.date = {$gte: from, $lte: to}
  ```
* **Creating appointments**: frontend constructs ISO UTC strings:

  ```js
  new Date(`${date}T${time}:00`).toISOString()
  ```
* **CORS**: set `CORS_ORIGIN` to your frontend origin (use `*` only for dev).
* **Two-page UI**: Create (form) + List (filters: date, q, CNI; edit reason/delete).

---

## Scripts

### Backend (from `backend/`)

```bash
npm run dev    # nodemon
npm start      # node server.js
```

### Frontend (from `frontend/`)

```bash
npm run dev
npm run build
npm run preview
```

---

## Troubleshooting

* **Vite error: Node too old**

  > “Vite requires Node 20.19+ or 22.12+”
  > Upgrade Node (use `nvm`), then reinstall deps.

* **Frontend container exits with code 0**
  Use Nginx (Dockerfile above) or `http-server`. Ensure `dist/` exists and the process stays in foreground.

* **Fetch error on phone**
  `VITE_API_URL` must be `http://<PC_IP>:4000` (not localhost). Update backend `CORS_ORIGIN` to match frontend origin.

* **CORS errors**
  Set `CORS_ORIGIN=http://localhost:5173` (or your device/domain). For multiple origins, use a custom CORS function.

* **`npm ci` fails in Docker (lock mismatch)**
  Regenerate `package-lock.json` from your current `package.json`:

  ```bash
  rm -f package-lock.json
  npm install
  ```

  Then build again (keeps reproducible builds).

* **EACCES in frontend**
  Don’t use `sudo npm i`. Fix ownership:

  ```bash
  sudo chown -R "$USER":"$USER" frontend
  rm -rf frontend/node_modules frontend/package-lock.json
  npm i
  ```

---

## Postman (optional)

Create `{{baseUrl}}` environment var (default `http://localhost:4000`).
Requests:

* `POST {{baseUrl}}/api/appointments` (create)
* `GET  {{baseUrl}}/api/appointments?date=YYYY-MM-DD`
* `GET  {{baseUrl}}/api/appointments?q=...`
* `GET  {{baseUrl}}/api/appointments?CNI=...`
* `PUT  {{baseUrl}}/api/appointments/{{id}}`
* `DELETE {{baseUrl}}/api/appointments/{{id}}`

---

