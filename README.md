# Liga Profesional BCL

Aplicacion web para la Liga Profesional BCL.

## Estructura

- `api/`: backend PHP.
- `client/`: frontend React/Vite.
- `README.md`: guia general.

## Requisitos

- Laragon o un stack PHP/MySQL equivalente.
- Node.js para el frontend.

## Configuracion local

1. Copia `api/.env.example` a `api/.env`.
2. Rellena `DB_*` con tus credenciales locales.
3. Si vas a usar el alta de admin inicial, define `ADMIN_INITIAL_PASSWORD` en `api/.env`.
4. En `client/`, instala dependencias con `npm install`.

## Ejecucion

- Backend: sirve `api/` con tu servidor PHP.
- Frontend:

```bash
cd client
npm run dev
```

## Notas

- No se versionan los exports de Hostinger, builds generados, zips, dumps SQL ni ficheros `.env`.
- `api/db.php` lee la configuracion desde `api/.env`.
