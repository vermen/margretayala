# Margret Design — web

Interfaz del sistema con Next.js 16 (App Router), React 19 y Tailwind 4. El navegador nunca habla con Oracle ni con la API: el servidor de Next valida la sesión y llama a la API.

## Requisitos

- Node 24 (`.nvmrc` en la raíz). Con Node 26 `next build` falla al prerenderizar; no es un error del proyecto.
- La API de `apps/api` corriendo en `http://localhost:3001`.

## Puesta en marcha

Desde `apps/web`:

```bash
npm ci
cp .env.example .env
npm run dev
```

La aplicación escucha en `http://localhost:3000`.

## Variables de entorno

| Variable | Valor por defecto | Uso |
| --- | --- | --- |
| `API_URL` | `http://localhost:3001` | URL base de la API; solo la usa el servidor de Next. |

## Rutas

| Ruta | Acceso | Contenido |
| --- | --- | --- |
| `/` | Pública | Portada del scaffold, sin cambios. |
| `/operacion/acceso` | Pública | Inicio de sesión. Si ya hay sesión, redirige a `/operacion`. |
| `/operacion` | Protegida | Panel operativo. Sin sesión válida redirige a `/operacion/acceso`. |

## Sesión

1. El formulario de acceso envía correo y contraseña a una Server Action.
2. La Server Action llama a `POST /auth/session` de la API y copia el token a una cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción.
3. El layout de `/operacion` valida la cookie contra `GET /auth/session` en cada petición; si la API no responde o la sesión no es válida, redirige al acceso.
4. Cerrar sesión borra la cookie y revoca la sesión en Oracle con `DELETE /auth/session`.

El token nunca llega a JavaScript del navegador: la cookie es `HttpOnly`.

## Diseño

Referencia obligatoria: [`references/guia-visual.md`](references/guia-visual.md).

- Bodoni Moda para titulares (`font-display`) y Montserrat para el resto (`font-sans`), cargadas con `next/font/local` desde `references/marca/03_TIPOGRAFIAS/`.
- Paleta en `globals.css`: `brand-wine`, `brand-pink`, `brand-raspberry` y `brand-cream`.
- Etiquetas visibles, foco marcado y errores con texto, no solo color.

## Verificación

```bash
npm run lint
npm run build
```

El recorrido manual de acceso es: `/operacion` sin sesión → `/operacion/acceso`; iniciar sesión con una cuenta interna → `/operacion`; cerrar sesión → vuelta al acceso.
