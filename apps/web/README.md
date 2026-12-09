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
| `/operacion` | Protegida | Entrada al panel; redirige a `/operacion/pedidos`. |
| `/operacion/pedidos` | Protegida | Hasta 50 pedidos recientes, del más nuevo al más antiguo, sin teléfono ni correo. |
| `/operacion/pedidos/nuevo` | Protegida | Alta con una o más prendas; si falla el guardado, conserva lo ingresado. |
| `/operacion/pedidos/:orderId` | Protegida | Detalle con contacto y prendas. La fecha solicitada no confirma la entrega. |

Sin sesión válida, las rutas protegidas redirigen a `/operacion/acceso`. La API ya admite edición con control de versión; el formulario web corresponde al paso 8.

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

1. Levanta la [API](../api/README.md) y abre [el panel](http://localhost:3000/operacion/pedidos). Sin sesión debe ir al acceso; inicia sesión con una cuenta interna de prueba.
2. Pulsa **Nuevo pedido**, elige WhatsApp y registra dos prendas con datos ficticios. Al guardar debe abrirse el detalle.
3. Pulsa **Volver a pedidos**. Comprueba que el nuevo pedido aparece primero, se puede reabrir y no muestra teléfono ni correo en la lista. Si el formulario rechaza el guardado, comprueba que conserva lo ingresado.
4. Repite el recorrido a 360 px sin desplazamiento horizontal. Cierra sesión y verifica que no puedes volver al listado o al detalle sin iniciar sesión.

Si la API del puerto `3001` quedó abierta con un build anterior, recompílala y reiníciala antes de probar pedidos. Los pasos 1 a 7 se explican en la [guía de código](../../docs/explicacion-codigo.md).
