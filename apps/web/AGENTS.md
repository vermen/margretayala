# Margret Design — web

## Estado y verificación

- `apps/web` es el único paquete de interfaz: su `package.json` y `package-lock.json` son locales. Desde esta carpeta, usa `npm ci`, `npm run dev`, `npm run lint` y `npm run build`. No hay scripts de test ni de typecheck separado.
- Usa Node 24 (ver `.nvmrc` en la raíz). Con Node 26, `next build` falla al prerenderizar con `Cannot read properties of null (reading 'useContext')`; no es un error del proyecto.
- La entrada es `src/app/layout.tsx` y la portada pública está en `src/app/page.tsx`. `@/*` apunta a `src/*`. No editar `next-env.d.ts` ni los tipos generados en `.next/`.
- Tailwind se carga desde `src/app/globals.css` con `@import "tailwindcss"` y se procesa con `@tailwindcss/turbopack` en `next.config.ts`; no añadir otra cadena de procesamiento CSS. Esa config ya activa `cacheComponents` y `partialPrefetching`: consultar la documentación instalada antes de introducir datos dinámicos.

## Panel y pedidos

- La [spec 01](../../specs/01-pedidos-manuales.md) está implementada hasta el paso 8. Consultar `STATUS.md` si existe en el entorno local.
- `/operacion` redirige al listado. El grupo `src/app/operacion/(panel)/` protege el listado, alta, detalle y edición de pedidos; las piezas reutilizables están en `src/features/orders/`.
- `/cotizar` recibe solicitudes sin sesión; `/operacion/solicitudes` y su detalle requieren acceso interno. Mantener WhatsApp y medidas solo en el detalle protegido.
- Las fichas de `/operacion/clientes` son internas, no cuentas públicas. Las altas o vinculaciones se confirman en el formulario de pedido o cotización. Las medidas verificadas solo se copian desde la ficha confirmada.
- El menú público **Cotizar** apunta al formulario sin cuenta. `/c/:token` es la consulta privada sin sesión: tras aceptar, permite reportar abonos mientras el pedido reciba comprobantes. No debe incluir datos internos, enlaces de terceros ni registrar el token. Nequi solo muestra los datos del negocio configurados en el servidor; no conectar servicios de pago.
- Alta y edición comparten `OrderForm`. Al editar, enviar la `version` del detalle mediante el servidor web. Ante `409`, conservar el borrador y mostrar la versión actual por separado; solo una confirmación explícita puede reemplazar lo ingresado.
- El servidor web actúa como BFF: valida la sesión y llama a `apps/api`. El navegador no llama directamente a la API ni a Oracle. No almacenar en caché los pedidos ni incluir teléfono o correo en el listado; esos datos pertenecen al detalle protegido.
- Los comprobantes se consultan solo desde el detalle protegido del pedido. La ruta de archivo comprueba sesión y pedido en la API y responde sin caché; no incluir archivos en listados ni en la cotización privada.
- Verificar con datos ficticios acceso, alta, detalle, orden descendente, estados de carga/vacío/error y reintento. Para edición, abrir dos sesiones con la misma versión y comprobar que el segundo guardado no sobrescribe al primero. Revisar foco visible y navegación a 360 px sin desplazamiento horizontal.
- `/vista-previa/mis-pedidos` es una maqueta solo de desarrollo con datos ficticios. No usarla como ruta real de cuentas ni conectarla a datos de clientes.
- `/mis-pedidos` usa una sesión de cliente separada de la del equipo. La API limita la consulta a la ficha autenticada. El enlace de activación o recuperación lleva el token en el fragmento, no en la ruta ni en parámetros de consulta.
- En `/mis-pedidos` se muestran los términos aceptados, el historial de comprobantes del cliente y el formulario de abono cuando la recepción está abierta. El enlace privado sigue siendo el canal para aceptar nuevas cotizaciones; el portal no expone su token ni archivos de evidencia.
- El enlace privado de una cotización aceptada permite crear la cuenta con correo y contraseña e inicia sesión al terminar. Los códigos por correo quedan para invitación o recuperación cuando haya remitente configurado.
- El formulario de correo y contraseña es compartido; la credencial validada determina si se abre `/mis-pedidos` u `/operacion`. Los códigos se reservan para activar o recuperar la cuenta del cliente.
- Al cerrar cada paso, actualizar `STATUS.md` y [`docs/explicacion-codigo.md`](../../docs/explicacion-codigo.md); ajustar los README y este archivo si cambian rutas, arranque o decisiones.

## Decisiones para las próximas specs

- Aplicar SDD: acordar alcance y criterios verificables en `specs/` en la raíz antes de implementar cada módulo. Orden: pedidos manuales → confirmación de fecha y anticipos → cotizaciones y medidas → tienda, carrito y galería pública.
- La [guía visual de Margret Ayala](references/guia-visual.md) es referencia obligatoria para todas las interfaces del sistema, tanto del panel operativo como de la tienda y la galería pública. Enlazarla desde cada spec con interfaz y aplicar su lista de verificación visual.
- La confección es bajo pedido: no hay stock de prendas terminadas. Distinguir fecha solicitada de fecha confirmada y estados de confección de estados de pago. Pedidos manuales, carrito y cotizaciones aceptadas convergen en el mismo flujo de pedidos.
- La galería no es el catálogo: distinguir piezas realizadas de conceptos o prototipos; una consulta desde la galería debe conservar la referencia a la pieza.
- Frontend previsto: Atomic Design con shadcn/ui (aún no instalado), base visual compartida y componentes específicos junto a su módulo. Distinguir la tienda editorial del panel operativo.
- Backend existente: `apps/api` con NestJS y Oracle. El dominio y los casos de uso de pedidos no dependen del framework ni de Oracle. Solo la API accede a la base; usa SQL explícito con `node-oracledb` y migraciones versionadas.
- Organizar las pruebas por módulo sin duplicar cobertura: unitarias para reglas, integración con Oracle real para persistencia y concurrencia, E2E para recorridos críticos. Vercel Hobby queda reservado a demos no comerciales con datos ficticios.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
