# Informe de estado actual y mejoras — Sistema de Gestión de Hoteles

Fecha: 2026-12-16
Alcance: revisión del repositorio `NicolasSRC/System-Hoteles` contra los criterios de la prueba técnica (prueba de referencia no versionada, en `docs/refs/`).

---

## 1. Resumen ejecutivo

El proyecto **cumple la funcionalidad y la arquitectura exigidas**: backend PHP/Laravel 12 desacoplado, API REST, PostgreSQL con reglas de negocio reforzadas en base de datos, frontend React + TypeScript, tests en ambos lados, Docker, CI y documentación UML. Las brechas principales son de **entrega y operación**: falta publicar/enlazar el frontend desplegado, la imagen Docker incorpora el `APP_KEY` en build, y queda deuda menor de manejo de errores y documentación de API.

| Área | Estado |
|---|---|
| Backend PHP / REST / desacoplado | Cumple |
| PostgreSQL + dump instalable | Cumple |
| Reglas de negocio (matriz, máximo, unicidad) | Cumple (app + BD) |
| Frontend React + TypeScript | Cumple (React 19, TS `strict`) |
| Tests frontend | Cumple — 23 tests Vitest en verde |
| Tests backend | Implementados (Feature: Hotel CRUD y TipoHabitación); no ejecutados en esta revisión por no haber PHP/PostgreSQL local |
| Lint / build frontend | Cumple (`eslint` sin errores, `tsc -b && vite build` OK) |
| UML y documentación | Cumple (`docs/diagrama-uml.png`, `docs/DOCUMENTACION.md`, READMEs reescritos) |
| Despliegue en la nube + link | Parcial — backend en Render; URL pública del frontend no está registrada en el repo |
| Repo GIT público | Cumple (`https://github.com/NicolasSRC/System-Hoteles.git`) |

---

## 2. Cumplimiento de criterios de aceptación

### Funcionales

| Criterio | Veredicto | Evidencia |
|---|---|---|
| La cantidad configurada no supera el máximo del hotel | Cumple | `StoreTipoHabitacionRequest::withValidator` + trigger `trigger_check_habitaciones` (migración `2025_02_27_160917` y dump) |
| No existen hoteles repetidos | Cumple | `StoreHotelRequest`: `unique:hoteles,nombre` y `unique:hoteles,nit`; restricciones `UNIQUE` en BD |
| No existen tipo+acomodación repetidos por hotel | Cumple | `UNIQUE (hotel_id, tipo, acomodacion)` + `UniqueConstraintViolationException` |
| Catálogos sin administradores | Cumple | Tipos y acomodaciones fijados por CHECK/validación, sin CRUD de catálogos |
| Matriz tipo → acomodación | Cumple | CHECK `valid_acomodacion` + FormRequests + `frontend/src/constants/roomTypes.ts` |
| Portátiles 13–15" | Cumple parcialmente | UI con Tailwind responsive (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, contenedores centrados); sin pruebas en dispositivos reales |

### Técnicos

| Criterio | Veredicto | Evidencia |
|---|---|---|
| Aplicación RESTful | Cumple | `routes/api.php`: recursos `hoteles` y subrecurso `habitaciones`, verbos y códigos HTTP (201/204/422/409) |
| Back y front desacoplados | Cumple | Frontend consume exclusivamente la API vía `src/services/api.ts` |
| Backend en PHP | Cumple | Laravel 12, PHP ^8.2 |
| Diagramas UML / documentación | Cumple | `docs/diagrama-uml.png`, `docs/DOCUMENTACION.md`, READMEs por módulo |
| Base de datos PostgreSQL | Cumple | `DB_CONNECTION=pgsql`, `db/hotel_db_dump.sql`, Docker instala `pdo_pgsql` |
| Despliegue en nube + link | Parcial | Backend: `https://hotel-backend-p2em.onrender.com` (configurado en `frontend/.env.production`). Frontend: sin URL registrada |
| Código en repo GIT público | Cumple | `https://github.com/NicolasSRC/System-Hoteles.git` (rama `main`) |
| Navegadores Firefox y Chrome | Cumple | Stack estándar (React 19 / Vite 6 / Tailwind 3), sin APIs propietarias |
| Buenas prácticas (patrones, SOLID) | Cumple | Repositorios + interfaces enlazadas en `AppServiceProvider`, Form Requests, controllers delgados, excepción de dominio, validación en dos capas |
| Dump de BD listo para instalar | Cumple | `db/hotel_db_dump.sql` (tablas, UNIQUE, CHECK, trigger y función) |
| Paso a paso de despliegue | Cumple | `README.md` raíz, `backend/README.md`, `frontend/README.md` |

---

## 3. Cambios realizados en esta iteración

### Frontend
1. **Migración de Jest a Vitest 5** (`vitest`, `@vitest/coverage-v8`, `jsdom`): configuración en `vite.config.ts`, setup en `vitest.setup.ts`, scripts `test`, `test:watch`, `test:coverage`. Eliminadas dependencias obsoletas (`jest`, `ts-jest`, `@types/jest`, `identity-obj-proxy`, `text-encoding`, `ts-node`, `eslint-plugin-jest`) y las no usadas (`history`, `util`).
2. **Tipado de la capa API corregido**: las firmas declaraban `AxiosResponse<{ data: Hotel }>` pero el backend devuelve el recurso directamente; ahora `getHotels(): AxiosResponse<Hotel[]>`, `getHotel(): AxiosResponse<Hotel>`, etc. Se añadieron tipos unión `TipoHabitacion` y `Acomodacion`.
3. **Eliminación de interfaces duplicadas** de `Hotel` y `RoomType` en `HotelDetail`, `HotelForm`, `HotelList`, `RoomTypeForm`; ahora se importan de `services/api.ts`.
4. **Matriz de acomodaciones centralizada** en `src/constants/roomTypes.ts` (fuente única en el frontend, espejo del backend).
5. **Bug de variable de entorno corregido**: `frontend/.env.production` definía `REACT_APP_API_URL`, que Vite no expone (`import.meta.env.VITE_API_URL`); en producción se habría usado el fallback `http://localhost:8000/api`. Ahora usa `VITE_API_URL`.
6. **Tests adaptados**: `jest.fn/mock` → `vi.*`, mocks tipados con `vi.mocked()`, helper `mockResponse()` en `src/__tests__/testUtils.ts`.
7. **CI actualizado**: Node 22 (requerido por Vite 6 / Vitest 5 / jsdom 31) y `npm test` en lugar de `--watchAll=false`.

### Documentación
8. `README.md` raíz reescrito: arquitectura, inicio rápido real, tests, despliegue y enlaces.
9. `backend/README.md` reescrito: stack, reglas y dónde se validan, endpoints con ejemplos, instalación paso a paso (dump y migraciones), Docker/Render, tests.
10. `frontend/README.md` reescrito: stack, requisitos, `VITE_API_URL`, scripts, testing, estructura, build y despliegue.
11. `docs/DOCUMENTACION.md`: URL de clonado actualizada al repositorio vigente.
12. `docs/refs/` excluido del control de versiones (`.gitignore` raíz).

---

## 4. Deuda técnica y riesgos detectados

| # | Severidad | Hallazgo | Impacto |
|---|---|---|---|
| 1 | Alta | La URL pública del frontend no está registrada en el repo ni en la documentación | Criterio de despliegue incompleto para evaluación |
| 2 | Alta | `Dockerfile` ejecuta `php artisan key:generate` en build y escribe `.env` dentro de la imagen | `APP_KEY` queda fijada en la imagen y compartida entre instancias; rotarla requiere rebuild |
| 3 | Media | `TipoHabitacionController::update` no captura `UniqueConstraintViolationException` (sí lo hace `store`) | Un duplicado tipo+acomodación en edición devuelve 500 en lugar de 409/422 |
| 4 | Media | No existe endpoint `GET /hoteles/{id}/habitaciones` | El detalle de habitaciones solo se obtiene embebido en `GET /hoteles/{id}`; API menos completa |
| 5 | Media | `ciudad` es texto libre sin catálogo ni normalización | Riesgo de datos inconsistentes ("Cartagena" vs "CARTAGENA") que afecta reportes |
| 6 | Media | Tests backend no ejecutados en esta revisión (sin PHP/PostgreSQL local) | Verificar en entorno con BD antes de entregar |
| 7 | Baja | `frontend/.env.production` versionado con URL de Render | Aceptable al ser URL pública, pero conviene documentar la variable en el proveedor de hosting |
| 8 | Baja | Sin documentación OpenAPI/Swagger de la API | Onboarding más lento; la prueba no lo exige |
| 9 | Baja | Frontend sin pruebas de accesibilidad ni de layout a 13" | Criterio de portátiles cubierto solo por diseño responsive |
| 10 | Baja | `Dockerfile` ejecuta `chmod -R 777 /var/www/html/database` | Permisos más amplios de lo necesario |

---

## 5. Plan de mejoras priorizado

### Corto plazo (entrega)
1. Publicar el frontend (Vercel/Netlify/Render Static) con `VITE_API_URL` apuntando al backend y añadir la URL al `README.md` y a este informe.
2. Mover `APP_KEY` a variable de entorno del proveedor y retirar `key:generate` del `Dockerfile` (o generarla en `entrypoint.sh` si no existe).
3. Ejecutar `php artisan test` con PostgreSQL y confirmar suite backend en verde.

### Medio plazo (calidad)
4. Capturar `UniqueConstraintViolationException` también en `TipoHabitacionController::update` y `HotelController::update`, homogeneizando códigos HTTP.
5. Añadir `GET /hoteles/{id}/habitaciones` y tests de contrato.
6. Incorporar en CI: `npm run build` en frontend y Laravel Pint/PHPStan en backend.
7. Normalizar ciudades con un catálogo simple (tabla `ciudades` + endpoint de consulta sin administración) o validación con `Rule::in`.

### Largo plazo (evolución)
8. Documentación OpenAPI generada (l5-swagger / Scramble) publicada en `/api/docs`.
9. Tests E2E (Playwright) para flujos críticos y verificación visual en 1366×768.
10. Paginación/búsqueda en `GET /hoteles` y auditoría de cambios.
