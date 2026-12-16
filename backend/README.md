# Backend — Sistema de Gestión de Hoteles (Decameron)

API REST en **PHP 8.2 / Laravel 12** con **PostgreSQL** para administrar hoteles, sus tipos de habitación y acomodaciones.

## Stack

| Componente | Versión |
|---|---|
| PHP | ^8.2 |
| Laravel | ^12.0 |
| Base de datos | PostgreSQL |
| Servidor en producción | Apache + PHP-FPM (Docker) |
| Tests | PHPUnit |

## Reglas de negocio implementadas

| Regla | Dónde se valida |
|---|---|
| Nombre y NIT de hotel únicos | `hoteles.nombre UNIQUE`, `hoteles.nit UNIQUE` + `StoreHotelRequest` / `UpdateHotelRequest` |
| Máximo de habitaciones por hotel (`numero_habitaciones`) | `StoreTipoHabitacionRequest` / `UpdateTipoHabitacionRequest` + trigger PostgreSQL `trigger_check_habitaciones` |
| Sin tipo+acomodación repetidos en el mismo hotel | `UNIQUE (hotel_id, tipo, acomodacion)` |
| Tipo de habitación válido (`ESTANDAR`, `JUNIOR`, `SUITE`) | CHECK `tipo_check` + validación en FormRequest |
| Matriz tipo → acomodación | CHECK `valid_acomodacion` + validación en FormRequest |
| Cantidad de habitaciones positiva | CHECK `tipos_habitacion_cantidad_check` |

### Matriz tipo → acomodación permitida

| Tipo | Acomodaciones válidas |
|---|---|
| `ESTANDAR` | `SENCILLA`, `DOBLE` |
| `JUNIOR` | `TRIPLE`, `CUADRUPLE` |
| `SUITE` | `SENCILLA`, `DOBLE`, `TRIPLE` |

## Arquitectura

```
Routes (routes/api.php)
  └─ Controllers (app/Http/Controllers)
       ├─ Form Requests (app/Http/Requests)  → validación
       └─ Repositories (app/Repositories)    → acceso a datos vía interfaces
            └─ Models (app/Models: Hotel, TipoHabitacion)
```

- **Controllers** delgados: delegan validación a Form Requests y persistencia a Repositories.
- **Interfaces de repositorio** (`HotelRepositoryInterface`, `TipoHabitacionRepositoryInterface`) enlazadas en `AppServiceProvider` → facilita testeo y cumple inversión de dependencias (SOLID).
- **Excepción de dominio** `UniqueConstraintViolationException` para traducir violaciones de unicidad de PostgreSQL a respuestas HTTP.
- **Restricciones e integridad** reforzadas en la base de datos (CHECK, UNIQUE, trigger), no solo en la aplicación.

## Endpoints

Base URL: `/api`

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/hoteles` | Lista todos los hoteles |
| POST | `/hoteles` | Crea un hotel |
| GET | `/hoteles/{id}` | Detalle de un hotel (incluye `tipos_habitacion`) |
| PUT | `/hoteles/{id}` | Actualiza un hotel |
| DELETE | `/hoteles/{id}` | Elimina un hotel (cascada sobre sus tipos de habitación) |
| POST | `/hoteles/{id}/habitaciones` | Crea un tipo de habitación para el hotel |
| PUT | `/hoteles/{id}/habitaciones/{habitacion}` | Actualiza un tipo de habitación |
| DELETE | `/hoteles/{id}/habitaciones/{habitacion}` | Elimina un tipo de habitación |

### Ejemplo de payload

```json
POST /api/hoteles
{
  "nombre": "DECAMERON CARTAGENA",
  "direccion": "CALLE 23 58-25",
  "ciudad": "CARTAGENA",
  "nit": "12345678-9",
  "numero_habitaciones": 42
}
```

```json
POST /api/hoteles/1/habitaciones
{
  "tipo": "ESTANDAR",
  "acomodacion": "SENCILLA",
  "cantidad": 25
}
```

## Ejecutar en local (paso a paso)

### 1. Requisitos previos

- PHP >= 8.2 con extensiones `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `zip`
- Composer
- PostgreSQL >= 14 (pgAdmin o `psql`)
- Git

Verifica que tienes todo:

```bash
php -v
composer --version
psql --version
```

### 2. Clonar el repositorio

```bash
git clone https://github.com/NicolasSRC/System-Hoteles.git
cd System-Hoteles/backend
```

### 3. Instalar dependencias

```bash
composer install
```

### 4. Configurar variables de entorno

```bash
cp .env.example .env
php artisan key:generate
```

Edita `.env`:

```env
APP_URL=http://localhost:8000
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=hotel_db
DB_USERNAME=postgres
DB_PASSWORD=tu_password
```

### 5. Crear la base de datos

Opción A — **desde el dump entregado** (recomendado para revisión):

```bash
createdb -U postgres hotel_db
psql -U postgres -d hotel_db -f ../db/hotel_db_dump.sql
```

Opción B — **con migraciones**:

```bash
php artisan migrate
```

### 6. Levantar el servidor

```bash
php artisan serve
```

La API queda disponible en `http://localhost:8000/api/hoteles`.

## Tests

Los tests usan PostgreSQL (no SQLite, por el trigger y las constraints). Configura `.env.testing` o las variables de entorno y ejecuta:

```bash
php artisan test
```

> En CI los tests corren con `./vendor/bin/phpunit --configuration phpunit.xml` contra un servicio PostgreSQL.

## Despliegue con Docker

El backend incluye `Dockerfile` (PHP 8.2 + Apache + `pdo_pgsql`) y `entrypoint.sh`:

- Al arrancar, ejecuta `php artisan migrate --force && php artisan db:seed --force` una sola vez (crea `database/.migrations_loaded`).
- Inicia Apache en `$PORT` (Render inyecta `PORT` automáticamente).

Construir y ejecutar:

```bash
docker build -t hotels-backend .
docker run -p 8080:80 \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=5432 \
  -e DB_DATABASE=hotel_db \
  -e DB_USERNAME=postgres \
  -e DB_PASSWORD=tu_password \
  hotels-backend
```

### Producción (Render)

- Servicio web desde `backend/Dockerfile`, raíz del repo o directorio `backend`.
- Variables requeridas: `APP_KEY` (recomendado definirla en el panel, p. ej. `base64:...`), `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `PORT` (lo inyecta Render).
- `FRONTEND_URL`: orígenes permitidos por CORS separados por coma (p. ej. `https://mi-frontend.vercel.app`). Por defecto permite `http://localhost:5173` y `http://127.0.0.1:5173`.

## Estructura relevante

```
backend/
├── app/
│   ├── Exceptions/UniqueConstraintViolationException.php
│   ├── Http/Controllers/HotelController.php
│   ├── Http/Controllers/TipoHabitacionController.php
│   ├── Http/Requests/*Request.php
│   ├── Models/Hotel.php, TipoHabitacion.php
│   └── Repositories/*.php
├── database/
│   ├── migrations/        # incluye trigger check_habitaciones_max
│   ├── factories/
│   └── seeders/
├── routes/api.php
├── tests/Feature/         # HotelControllerTest, TipoHabitacionControllerTest
├── Dockerfile
└── entrypoint.sh
```

## Notas

- Los catálogos (tipos de habitación y acomodaciones) están fijados por las reglas del negocio; no existe CRUD de administración para ellos.
- La validación de reglas vive en dos capas: aplicación (Form Requests) y base de datos (constraints/trigger), por lo que cualquier operación es segura incluso si se ejecuta SQL directamente.
