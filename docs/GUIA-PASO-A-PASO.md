# Guía paso a paso — Instalar y desplegar el Sistema de Gestión de Hoteles

Esta guía está escrita para que **cualquier persona, sin experiencia previa**, pueda:

1. Instalar la base de datos desde el dump (`db/hotel_db_dump.sql`).
2. Ejecutar la aplicación completa en su computador.
3. Desplegar la aplicación completa en internet (backend, frontend y base de datos).

Si algo no funciona, al final hay una sección de **Problemas frecuentes**.

---

## 0. ¿Qué necesito descargar? (requisitos)

| Herramienta | Para qué sirve | Descarga | ¿Obligatoria? |
|---|---|---|---|
| **Git** | Descargar el código | https://git-scm.com/downloads | Sí |
| **Node.js 20 o superior** (recomendado 22) | Compilar y ejecutar el frontend | https://nodejs.org | Sí |
| **PHP 8.2 o superior** + **Composer** | Ejecutar el backend en local | https://www.php.net/downloads y https://getcomposer.org/download/ | Sí (o usar Docker) |
| **PostgreSQL 16** (pgAdmin incluido) | Crear la base de datos local | https://www.postgresql.org/download/ | Sí (o usar Docker) |
| **Docker Desktop** | Alternativa para no instalar PHP/PostgreSQL | https://www.docker.com/products/docker-desktop/ | Opcional |
| Navegador | Abrir la aplicación | Chrome o Firefox | Sí |

> **Truco:** Si ya tienes **Docker Desktop** instalado, puedes saltarte la instalación de PHP, Composer y PostgreSQL (ver Opción A más abajo).

Para comprobar que algo quedó instalado, abre una terminal (PowerShell en Windows, Terminal en Mac) y escribe:

```bash
git --version
node --version
npm --version
php --version
composer --version
psql --version
```

Cada comando debe mostrar un número de versión. Si dice "no se reconoce", revisa que lo instalaste y cerraste/abriste la terminal.

---

## 1. Descargar el proyecto (una sola vez)

```bash
git clone https://github.com/NicolasSRC/System-Hoteles.git
cd System-Hoteles
```

Entra a la carpeta del proyecto. Todo lo demás se hace desde aquí.

---

## 2. Base de datos: ¿dump listo para instalar o migraciones?

El repositorio entrega **las dos formas** de crear la base de datos; ambas crean las mismas tablas, restricciones y el trigger que valida el máximo de habitaciones. **Elige solo una**:

| Forma | Cuándo usarla |
|---|---|
| **A. Cargar el dump** (`db/hotel_db_dump.sql`) | Entrega/evaluación, o cuando te piden "instalar la BD desde un dump". Deja la base lista de una sola vez. |
| **B. Migraciones de Laravel** (`php artisan migrate`) | Desarrollo diario. El contenedor Docker del backend ya las ejecuta solo al arrancar. |

> ⚠️ No hagas las dos cosas sobre la misma base: si ya cargaste el dump, las migraciones fallarán porque las tablas ya existen.

### 2.1 Crear la base de datos

Abre **pgAdmin** (o la consola `psql`) y crea una base llamada `hotel_db`.

- Con `psql`:
  ```bash
  psql -U postgres -c "CREATE DATABASE hotel_db;"
  ```
- O en pgAdmin: clic derecho en *Databases* → *Create* → *Database* → nombre `hotel_db` → *Save*.

### 2.2 Opción A — Cargar el dump (recomendada para entrega)

El archivo `db/hotel_db_dump.sql` ya está listo para instalar. Incluye:

- Tablas `hoteles` y `tipos_habitacion` con sus `UNIQUE` y `CHECK`.
- Función `check_habitaciones_max()`.
- Trigger `trigger_check_habitaciones` (impide que la suma de habitaciones supere el máximo del hotel).

Ejecuta en la terminal, desde la carpeta del proyecto:

```bash
psql -U postgres -d hotel_db -f db/hotel_db_dump.sql
```

Si `psql` te pide contraseña, es la del usuario `postgres` que definiste al instalar PostgreSQL. Deberías ver varios mensajes `CREATE TABLE`, `CREATE FUNCTION` y `CREATE TRIGGER` sin errores.

En **pgAdmin** también puedes hacerlo sin comandos: clic derecho sobre la base `hotel_db` → *Query Tool* → abrir `db/hotel_db_dump.sql` → botón *Run* (triángulo ▶).

> Si vas a desplegar en la nube con Neon (sección 4), puedes cargar el mismo dump ejecutando:
> ```bash
> psql "postgresql://USUARIO:PASSWORD@HOST/BASE?sslmode=require" -f db/hotel_db_dump.sql
> ```

### 2.3 Opción B — Crear la base con migraciones (solo backend nativo)

Si prefieres no usar el dump, después de configurar el `.env` del backend (paso 3.2) ejecuta:

```bash
cd backend
php artisan migrate
```

---

## 3. Ejecutar la aplicación en tu computador

Elige **Opción A (Docker, más fácil si no tienes PHP)** u **Opción B (instalación nativa)**.

### Opción A — Todo con Docker (recomendada si tienes Docker Desktop)

1. Abre **Docker Desktop** y espera a que diga "Engine running".
2. Crea el contenedor de PostgreSQL:
   ```bash
   docker run -d --name hotels-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hotel_db -p 5432:5432 postgres:16
   ```
   (Si ya tienes PostgreSQL local en el puerto 5432, usa `-p 5433:5432` y en el paso 4 cambia el puerto a 5433.)
3. Construye y arranca el backend. El contenedor ejecuta las migraciones y los seeders automáticamente (todo en una sola línea, válida en PowerShell, cmd y Mac/Linux):
   ```bash
   docker build -t hotels-backend ./backend
   docker run -d --name hotels-api -p 8000:80 -e DB_HOST=host.docker.internal -e DB_PORT=5432 -e DB_DATABASE=hotel_db -e DB_USERNAME=postgres -e DB_PASSWORD=postgres hotels-backend
   ```
4. Comprueba que el backend responde:
   ```bash
   curl http://localhost:8000/api/hoteles
   ```
   Debe devolver `[]`.
5. Arranca el frontend (paso 3.3).

> Si usaste la Opción A del dump (crear tablas con el dump) y además arrancas el contenedor, el `entrypoint.sh` intentará migrar sobre tablas existentes. Para ese caso arranca el contenedor saltando el entrypoint:
> `docker run -d --name hotels-api -p 8000:80 --entrypoint sh -e ... hotels-backend -c "apache2-foreground"`

### Opción B — Instalación nativa (PHP + Composer + PostgreSQL)

#### 3.1 Backend: instalar dependencias

```bash
cd backend
composer install
```

#### 3.2 Configurar el archivo `.env`

```bash
copy .env.example .env      # Windows
# cp .env.example .env      # Mac/Linux
php artisan key:generate
```

Abre `backend/.env` con un bloc de notas y ajusta la base de datos (si usaste el contenedor de PostgreSQL, usuario y contraseña son `postgres`):

```env
APP_URL=http://localhost:8000
APP_ENV=local
APP_DEBUG=true

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=hotel_db
DB_USERNAME=postgres
DB_PASSWORD=tu_password
DB_SSLMODE=prefer

SESSION_DRIVER=file
CACHE_STORE=file
QUEUE_CONNECTION=sync
FRONTEND_URL=http://localhost:5173
```

#### 3.3 Crear las tablas (si no cargaste el dump)

```bash
php artisan migrate
```

#### 3.4 Levantar el backend

```bash
php artisan serve
```

Deja esa terminal abierta. El backend queda en `http://localhost:8000`. Prueba en el navegador: `http://localhost:8000/api/hoteles` debe mostrar `[]`.

#### 3.5 Levantar el frontend

Abre **otra** terminal y ejecuta:

```bash
cd frontend
npm install
```

Crea el archivo `frontend/.env.local` con este contenido (una sola línea):

```env
VITE_API_URL=http://localhost:8000/api
```

Y arranca:

```bash
npm run dev
```

Abre en el navegador la dirección que indique la terminal (normalmente `http://localhost:5173`).

### 3.6 Comprobar que todo funciona

1. Crea un hotel (por ejemplo, `DECAMERON CARTAGENA`, NIT `12345678-9`, 42 habitaciones).
2. Entra al hotel y agrega un tipo de habitación `ESTANDAR` / `SENCILLA` / `25`.
3. Intenta agregar `JUNIOR` / `SENCILLA`: debe rechazarlo (acomodación inválida para Junior).
4. Intenta superar el total de habitaciones del hotel: debe rechazarlo con un mensaje.
5. Recarga la página del hotel (`/hoteles/1`): debe seguir funcionando.

### 3.7 (Opcional) Correr los tests

```bash
# Frontend
cd frontend
npm test

# Backend (requiere PHP y PostgreSQL configurados)
cd ../backend
php artisan test
```

---

## 4. Desplegar TODO en internet (en la nube)

Arquitectura de referencia: **Neon** (PostgreSQL) + **Render** (backend Docker) + **Vercel** (frontend).
Alternativas equivalentes: Railway o Fly.io para el backend, Netlify o Cloudflare Pages para el frontend.

> **Despliegue ya publicado de este repositorio:**
> - Frontend: **https://system-hoteles.vercel.app/**
> - Backend: **https://system-hoteles.onrender.com** (API en `/api/hoteles`)
>
> Las secciones 4.1 a 4.4 explican cómo reproducirlo desde cero; si solo quieres usarlo, abre la URL del frontend.

> Antes de empezar: confirma que el repositorio `https://github.com/NicolasSRC/System-Hoteles.git` sea **público**.

### 4.1 Base de datos en Neon (PostgreSQL gratis)

1. Crea una cuenta en https://neon.tech y un proyecto nuevo (región cercana, por ejemplo US East).
2. En el panel del proyecto, copia los datos de conexión (botón **Connect**): *host*, *database*, *user*, *password*. El proyecto queda con una rama `production`.
3. Carga el dump (o deja que el backend cree las tablas con migraciones al arrancar; **no ambas**):
   ```bash
   psql "postgresql://USUARIO:PASSWORD@HOST/BASE?sslmode=require" -f db/hotel_db_dump.sql
   ```
4. Si eliges migraciones, no cargues el dump: el contenedor del backend las ejecutará en el primer arranque.

### 4.2 Backend en Render (Docker)

1. Entra a https://render.com, crea cuenta con GitHub y autoriza el repositorio.
2. *New* → **Web Service** → elige `NicolasSRC/System-Hoteles`.
3. Configuración:
   - **Root Directory:** `backend`
   - **Runtime:** Docker
   - **Dockerfile Path:** `Dockerfile`
   - **Instance Type:** Free (o el que prefieras)
4. En **Environment Variables** agrega una por una:

   | Variable | Valor |
   |---|---|
   | `APP_ENV` | `production` |
   | `APP_DEBUG` | `false` |
   | `APP_KEY` | `base64:...` (genérala abajo) |
   | `DB_CONNECTION` | `pgsql` |
   | `DB_HOST` | host de Neon (ej. `ep-xxx.us-east-2.aws.neon.tech`) |
   | `DB_PORT` | `5432` |
   | `DB_DATABASE` | base de Neon (ej. `neondb`) |
   | `DB_USERNAME` | usuario de Neon |
   | `DB_PASSWORD` | contraseña de Neon |
   | `DB_SSLMODE` | `require` |
   | `SESSION_DRIVER` | `file` |
   | `CACHE_STORE` | `file` |
   | `QUEUE_CONNECTION` | `sync` |
   | `FRONTEND_URL` | `https://system-hoteles.vercel.app` (ver paso 4.4) |

   Para generar el `APP_KEY` sin tener PHP instalado, con Docker:
   ```bash
   docker run --rm php:8.2-cli -r "echo 'base64:'.base64_encode(random_bytes(32));"
   ```
5. **No** definas `PORT`: Render lo asigna automáticamente y el contenedor ya está preparado para usarlo (escucha en `$PORT`).
6. Pulsa **Create Web Service** y espera a que el despliegue termine. Copia la URL pública (en este proyecto: `https://system-hoteles.onrender.com`).
7. Verifica: abre `https://system-hoteles.onrender.com/api/hoteles`. Debe responder `[]`. (En plan gratuito la primera petición puede tardar ~50 segundos mientras despierta el servicio.)

### 4.3 Frontend en Vercel (React/Vite)

1. Entra a https://vercel.com y crea cuenta con GitHub.
2. *Add New…* → **Project** → importa `NicolasSRC/System-Hoteles`.
3. Configuración:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (build `npm run build`, output `dist`)
   - **Environment Variable:** `VITE_API_URL` = `https://system-hoteles.onrender.com/api`
4. El archivo `frontend/vercel.json` ya incluye el rewrite para que recargar en `/hoteles/1` no dé error 404.
5. Pulsa **Deploy** y copia la URL pública (en este proyecto: `https://system-hoteles.vercel.app/`).

> Las variables de Vite se incrustan al construir: si cambias `VITE_API_URL`, debes hacer **Redeploy**.

### 4.4 Conectar frontend y backend (CORS)

1. Vuelve a Render → tu servicio backend → **Environment** → edita `FRONTEND_URL` con la URL del frontend (sin barra final; el backend también tolera barras finales):
   ```
   FRONTEND_URL=https://system-hoteles.vercel.app
   ```
   (Puedes permitir varias separadas por coma.)
2. Guarda: Render redeploya automáticamente.
3. Abre la URL de Vercel y prueba el flujo completo: crear hotel, agregar tipos de habitación, recargar `/hoteles/<id>`, eliminar.

### 4.5 Documentar las URLs

Las URLs públicas ya están registradas en el `README.md` (sección *Despliegue*): frontend `https://system-hoteles.vercel.app/` y backend `https://system-hoteles.onrender.com`. Al hacer `git push` a `main`, Vercel y Render vuelven a desplegar automáticamente.

---

## 5. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `git`/`node`/`php` "no se reconoce como comando" | No está instalado o la terminal no se reinició | Instálalo y abre una terminal nueva |
| Error de permisos al ejecutar `npm`/`neon` en PowerShell | Política de scripts de Windows | Usa `npm.cmd`, `neon.cmd` o ejecuta `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `psql: error: connection refused` | PostgreSQL no está corriendo o el puerto es otro | Abre *Services* y verifica el servicio PostgreSQL; revisa el puerto en `.env` |
| `psql: error: database "hotel_db" does not exist` | No creaste la base | Ejecuta `CREATE DATABASE hotel_db;` |
| Error de tabla existente al arrancar Docker | Cargaste el dump **y** además dejaste que el contenedor migre | Usa solo una de las dos formas (sección 2) |
| El frontend muestra error de red/CORS | `VITE_API_URL` incorrecta o el frontend no está en `FRONTEND_URL` | Revisa `frontend/.env.local`, la variable en Vercel y `FRONTEND_URL` en Render; redeploya |
| Al recargar `/hoteles/1` da 404 en el hosting | Falta el rewrite SPA | En Vercel ya está `frontend/vercel.json`; en Netlify agrega `frontend/public/_redirects` con `/* /index.html 200`; en Render Static usa rewrite `/*` → `/index.html` (200) |
| Backend gratuito tarda ~50 s en responder | El servicio gratuito de Render se suspende por inactividad | Es normal; espera y recarga |
| `php artisan migrate` falla con "relation hoteles already exists" | El dump ya creó las tablas | No ejecutes migraciones; usa la BD creada por el dump |
| Error `could not find driver` en PHP | Falta `pdo_pgsql` | Habilita `extension=pdo_pgsql` en `php.ini` (o usa Docker) |

---

## 6. Resumen ultra corto

```bash
# Local con Docker
docker run -d --name hotels-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=hotel_db -p 5432:5432 postgres:16
docker build -t hotels-backend ./backend
docker run -d --name hotels-api -p 8000:80 -e DB_HOST=host.docker.internal -e DB_PORT=5432 -e DB_DATABASE=hotel_db -e DB_USERNAME=postgres -e DB_PASSWORD=postgres hotels-backend
cd frontend && npm install
# crear frontend/.env.local con: VITE_API_URL=http://localhost:8000/api
npm run dev
```

```bash
# Dump de la BD
psql -U postgres -d hotel_db -f db/hotel_db_dump.sql
```

```text
Nube: Neon (base + dump) → Render (backend Docker, root backend, variables del paso 4.2) → Vercel (frontend, root frontend, VITE_API_URL) → FRONTEND_URL en Render con la URL de Vercel.
```
