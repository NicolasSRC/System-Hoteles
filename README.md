# Sistema de Gestión de Hoteles — Decameron

Aplicación web para que el área de operaciones hoteleras registre los hoteles de la compañía (datos básicos y tributarios) y asigne a cada hotel sus tipos de habitación y acomodaciones, respetando las reglas de negocio:

- **Estándar** → Sencilla o Doble
- **Junior** → Triple o Cuádruple
- **Suite** → Sencilla, Doble o Triple

La suma de habitaciones configuradas nunca puede superar el máximo definido para el hotel, no se permiten hoteles duplicados (nombre/NIT) ni combinaciones repetidas de tipo + acomodación dentro de un mismo hotel.

## Arquitectura

Proyecto **desacoplado** formado por dos aplicaciones independientes:

| Carpeta | Tecnología | Rol |
|---|---|---|
| `backend/` | PHP 8.2 + Laravel 12 + PostgreSQL | API REST (`/api/...`) |
| `frontend/` | React 19 + TypeScript + Vite | SPA que consume la API |
| `db/` | PostgreSQL | `hotel_db_dump.sql` listo para instalar |
| `docs/` | Markdown + UML | Documentación funcional y técnica |
| `.github/workflows/` | GitHub Actions | CI (tests backend + lint/tests frontend) |

Documentación detallada:

- [`backend/README.md`](backend/README.md) — API, reglas, endpoints, despliegue Docker.
- [`frontend/README.md`](frontend/README.md) — stack, scripts, estructura, tests.
- [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md) — casos de uso y requisitos.
- [`docs/diagrama-uml.png`](docs/diagrama-uml.png) — diagrama UML.
- [`docs/GUIA-PASO-A-PASO.md`](docs/GUIA-PASO-A-PASO.md) — guía paso a paso para instalar la BD (dump), ejecutar en local y desplegar todo en la nube.

## Inicio rápido (paso a paso)

### Requisitos

- PHP >= 8.2 con `pdo_pgsql`
- Composer
- PostgreSQL >= 14
- Node.js >= 20 y npm

### 1. Clonar

```bash
git clone https://github.com/NicolasSRC/System-Hoteles.git
cd System-Hoteles
```

### 2. Base de datos

```bash
createdb -U postgres hotel_db
psql -U postgres -d hotel_db -f db/hotel_db_dump.sql
```

### 3. Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
# editar .env con tus credenciales de PostgreSQL (DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD)
php artisan serve
```

API en `http://localhost:8000/api/hoteles`.

### 4. Frontend

```bash
cd ../frontend
npm install
# crear .env.local con: VITE_API_URL=http://localhost:8000/api
npm run dev
```

App en `http://localhost:5173`.

## Tests

```bash
# Backend (requiere PostgreSQL)
cd backend && php artisan test

# Frontend
cd frontend && npm test
```

## Despliegue

### URLs públicas

| Servicio | URL |
|---|---|
| Frontend (Vercel) | https://system-hoteles.vercel.app/ |
| Backend / API (Render) | https://system-hoteles.onrender.com/api/hoteles |
| Salud del backend | https://system-hoteles.onrender.com/up |
| Repositorio | https://github.com/NicolasSRC/System-Hoteles.git |

> El plan gratuito de Render suspende el backend por inactividad: la primera petición puede tardar ~50 segundos.

### Servicios

- **Base de datos:** Neon PostgreSQL (proyecto `system-hotel-db`, rama `production`), configurado con `neon.ts` + `.neon` (ignorado en git) y `neon deploy`. El esquema se crea con las migraciones de Laravel al arrancar el backend, o cargando `db/hotel_db_dump.sql`.
- **Backend:** Docker (`backend/Dockerfile`) en Render. Variables requeridas: `APP_KEY`, `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `DB_SSLMODE=require`, `SESSION_DRIVER=file`, `CACHE_STORE=file`, `QUEUE_CONNECTION=sync` y `FRONTEND_URL=https://system-hoteles.vercel.app` (CORS; se toleran barras finales y varios orígenes separados por coma).
- **Frontend:** build estático (`npm run build` → `dist/`) en Vercel con `VITE_API_URL=https://system-hoteles.onrender.com/api` y rewrite SPA a `/index.html` (`frontend/vercel.json`).

Las instrucciones detalladas (instalación local, dump y despliegue) están en [`docs/GUIA-PASO-A-PASO.md`](docs/GUIA-PASO-A-PASO.md).

## Repositorio

`https://github.com/NicolasSRC/System-Hoteles.git`
