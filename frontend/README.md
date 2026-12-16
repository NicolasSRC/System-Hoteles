# Frontend — Sistema de Gestión de Hoteles (Decameron)

Aplicación SPA en **React 19 + TypeScript + Vite 6** que consume la API REST Laravel del backend.

## Stack

| Componente | Versión |
|---|---|
| React | ^19.0 |
| TypeScript | ~5.7 (`strict: true`) |
| Vite | ^6.2 |
| React Router DOM | ^6.26 |
| Axios | ^1.8 |
| Tailwind CSS | ^3.4 |
| React Toastify | ^11 |
| Iconos | react-icons |
| Tests | Vitest 5 + Testing Library + jsdom |
| Lint | ESLint 9 (flat config) + typescript-eslint |

## Requisitos previos

- Node.js **20 o superior** (recomendado 22)
- npm 10+

```bash
node -v
npm -v
```

## Ejecutar en local (paso a paso)

### 1. Clonar el repositorio

```bash
git clone https://github.com/NicolasSRC/System-Hoteles.git
cd System-Hoteles/frontend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar la URL de la API

Crea un archivo `.env.local` (o `.env.development`) con:

```env
VITE_API_URL=http://localhost:8000/api
```

> Solo las variables con prefijo `VITE_` son expuestas por Vite. Si no defines `VITE_API_URL`, la app usa `http://localhost:8000/api` por defecto.

### 4. Levantar el servidor de desarrollo

```bash
npm run dev
```

Abre `http://localhost:5173`. Asegúrate de que el backend esté corriendo en el puerto configurado.

## Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo Vite |
| `npm run build` | Chequeo de tipos (`tsc -b`) + build de producción en `dist/` |
| `npm run preview` | Sirve localmente el build de producción |
| `npm run lint` | Ejecuta ESLint |
| `npm test` | Ejecuta los tests una vez con Vitest |
| `npm run test:watch` | Modo watch de Vitest |
| `npm run test:coverage` | Tests con reporte de cobertura (v8) |

## Testing

Los tests viven en `src/__tests__/` y usan **Vitest** con `globals: true` y `environment: jsdom` (configurado en `vite.config.ts`).

- Setup: `vitest.setup.ts` (matchers de `@testing-library/jest-dom`).
- Mocks de axios: helper `mockResponse()` en `src/__tests__/testUtils.ts`.

```bash
npm test            # ejecución única
npm run test:watch  # desarrollo
```

## Estructura

```
frontend/
├── src/
│   ├── components/        # Alert, Modal, HotelForm, HotelList, RoomTypeForm
│   ├── constants/
│   │   └── roomTypes.ts   # matriz tipo → acomodación (espejo del backend)
│   ├── pages/             # Hotels (listado), HotelDetail (detalle + tipos de habitación)
│   ├── services/api.ts    # cliente axios + tipos Hotel, RoomType, HotelData...
│   ├── __tests__/         # tests Vitest
│   ├── App.tsx            # rutas y layout
│   └── main.tsx
├── vite.config.ts         # configuración Vite + Vitest
├── vitest.setup.ts
├── eslint.config.js
└── tsconfig.*.json
```

## Reglas de negocio en el frontend

- `src/constants/roomTypes.ts` define `ACOMODACIONES_POR_TIPO`, la misma matriz que valida el backend:
  - `ESTANDAR` → `SENCILLA`, `DOBLE`
  - `JUNIOR` → `TRIPLE`, `CUADRUPLE`
  - `SUITE` → `SENCILLA`, `DOBLE`, `TRIPLE`
- El formulario de tipo de habitación solo muestra las acomodaciones válidas para el tipo seleccionado; si cambias el tipo, la acomodación se ajusta automáticamente.
- Los errores de validación del backend (422) se muestran como notificaciones toast.

## Build y despliegue

```bash
npm run build
```

Genera `dist/`. La URL del backend se inyecta en build mediante la variable `VITE_API_URL` (ver `.env.production.example`); no se versiona ningún `.env.production`.

Despliegue típico: cualquier hosting estático (Vercel, Netlify, Render Static Site, etc.) con:

- Build command: `npm run build`
- Publish directory: `dist`
- Variable de entorno: `VITE_API_URL` con la URL pública del backend (p. ej. `https://tu-backend.onrender.com/api`)
- Rewrite SPA a `/index.html` (ya incluido para Vercel en `vercel.json`; en Netlify añadir `public/_redirects` con `/* /index.html 200`)

## Notas

- La interfaz está optimizada para pantallas de portátiles de 13–15 pulgadas (rejillas responsivas y contenedores centrados).
- El frontend está totalmente desacoplado: se comunica con el backend únicamente mediante la API REST definida en `src/services/api.ts`.
