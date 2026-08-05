# BodaSync

Plantilla de invitación digital para bodas con buscador de invitados, pases QR, mapa de mesas, galería y panel administrativo.

## Ejecutar el frontend

```bash
cd client
npm install
npm run dev
```

## Ejecutar el backend

1. Copia `server/.env.example` como `server/.env`.
2. Completa tus credenciales y URLs.

```bash
cd server
npm install
npm run dev
```

## Personalización

Los nombres ficticios, textos y fecha principal están en `client/src/components/LandingPage.jsx`. Las imágenes genéricas están en `client/public/photos`.

> El proyecto entregado no incluye credenciales reales, historial de Git ni carpetas `node_modules`.

## Despliegue del frontend en Vercel

Este repositorio contiene dos aplicaciones:

- `client`: frontend React + Vite.
- `server`: backend Express + MongoDB.

La raíz del repositorio ya incluye `vercel.json`, por lo que puede importarse directamente en Vercel. También es válido seleccionar `client` como **Root Directory**; dentro de esa carpeta existe otro `vercel.json` para que las rutas de React como `/admin`, `/camara` y `/scan/...` funcionen al recargar.

### Variables del frontend en Vercel

Configura estas variables en **Project Settings > Environment Variables**:

```env
VITE_API_URL=https://TU-BACKEND.onrender.com
VITE_APP_URL=https://TU-PROYECTO.vercel.app
VITE_ADMIN_PASSWORD=cambia-esta-contrasena
```

Después ejecuta un nuevo despliegue. El backend de la carpeta `server` debe desplegarse en un servicio para Node.js, por ejemplo Render, y su variable `FRONTEND_URL` debe apuntar al dominio definitivo de Vercel.
