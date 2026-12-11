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

La aplicación escucha en `http://localhost:3000`. En desarrollo se fija el puerto `3000`: si está ocupado, cierra la otra instancia web en vez de arrancar en un puerto distinto. La API usa `3001`.

## Variables de entorno

| Variable | Valor por defecto | Uso |
| --- | --- | --- |
| `API_URL` | `http://localhost:3001` | URL base de la API; solo la usa el servidor de Next. |
| `PUBLIC_WEB_URL` | — | Origen público HTTPS para crear enlaces privados. Se admite un origen local para probar la consulta sin habilitar el botón de WhatsApp. |
| `NEXT_PUBLIC_DEMO_MODE` | — | Con `1`, avisa que los comprobantes son ficticios y limita fotos y PDF a 4 MiB para Vercel Hobby. Configurar antes de compilar. |
| `NEQUI_ACCOUNT_HOLDER`, `NEQUI_PAYMENT_KEY` | — | Titular y número o llave del Nequi del negocio. Para mostrar instrucciones hacen falta ambos. |
| `NEQUI_QR_PATH` | — | Ruta del archivo oficial de Nequi (JPEG o PNG, hasta 4 MiB), fuera de `public/` y sin versionar. |

Antes de activar Nequi, el negocio debe comprobar que titular, número o llave y QR correspondan al mismo destino. No se requieren credenciales de Nequi. Sin esta configuración se pueden seguir reportando abonos.

El servidor web omite de los registros de desarrollo las rutas con el token privado y los argumentos de las acciones de servidor.

## Rutas

| Ruta | Acceso | Contenido |
| --- | --- | --- |
| `/` | Pública | Portada de Margret Ayala y enlaces de contacto. |
| `/nosotros` | Pública | Misión, visión y valores de la marca. |
| `/cotizar` | Pública | Solicitud de cotización sin cuenta, con WhatsApp de contacto y medidas opcionales. |
| `/mis-pedidos` | Ingreso público; pedidos protegidos | Ingreso con correo y contraseña y consulta privada de los pedidos de la ficha verificada. |
| `/mis-pedidos/activar` | Invitación o recuperación de un solo uso | Confirma el código del correo acordado y permite definir la contraseña. El equipo comparte el enlace manualmente. |
| `/vista-previa/mis-pedidos` | Solo desarrollo | Bienvenida del atelier con la vitrina de la página 17 y pedidos ficticios. |
| `/c/:token` | Enlace privado, sin cuenta | Consulta de la versión publicada y reporte de abono tras aceptar, si la recepción está abierta. Tras aceptar, permite crear la cuenta de **Mis pedidos** con correo y contraseña. |
| `/c/:token/advance-reports`, `/c/:token/nequi-qr` | Enlace aceptado con recepción abierta | Carga privada al servidor web y consulta opcional del QR configurado. No sirven comprobantes enviados. |
| `/operacion/acceso` | Pública | Inicio de sesión. Si ya hay sesión, redirige a `/operacion`. |
| `/operacion` | Protegida | Entrada al panel; redirige a `/operacion/pedidos`. |
| `/operacion/pedidos` | Protegida | Hasta 50 pedidos recientes, con fecha de entrega confirmada o **Sin confirmar**, sin teléfono ni correo. |
| `/operacion/pedidos/nuevo` | Protegida | Alta con una o más prendas; si falla el guardado, conserva lo ingresado. |
| `/operacion/pedidos/:orderId` | Protegida | Detalle con contacto, prendas, confirmación de entrega, anticipos y revisión de comprobantes. |
| `/operacion/pedidos/:orderId/comprobantes[/:reportId]` | Protegida | Carga desde el panel y apertura del archivo del reporte indicado, sin caché. |
| `/operacion/pedidos/:orderId/editar` | Protegida | Edición de cabecera y prendas. Si otra sesión guardó primero, conserva el borrador y permite consultar la versión actual. |
| `/operacion/solicitudes` | Protegida | Listado de solicitudes de cotización, sin WhatsApp ni medidas. |
| `/operacion/solicitudes/:requestId` | Protegida | Descripción, WhatsApp, preferencia y medidas declaradas, si se compartieron. |
| `/operacion/clientes` y `/operacion/clientes/:customerId` | Protegida | Búsqueda por WhatsApp y edición de la ficha interna. |
| `/operacion/cotizaciones` y `/operacion/cotizaciones/:quoteId` | Protegida | Listado y detalle de borradores con precio final en COP y vigencia. |
| `/operacion/cotizaciones/nueva` | Protegida | Preparar un borrador, creando o vinculando una ficha con confirmación. También se puede empezar desde el detalle de una solicitud o un pedido. |

Sin sesión válida, las rutas protegidas redirigen a `/operacion/acceso`.

El cliente usa **Cotizar** en el menú de la portada sin iniciar sesión. **Cotizaciones** en el panel pertenece al equipo. Al publicar, el equipo puede copiar el enlace o abrir WhatsApp con el mensaje preparado y pulsar **Enviar** allí. En la vista local, usa **Ver enlace como cliente** en lugar de enviarlo a otro equipo o teléfono.

## Sesión

1. El formulario de acceso envía correo y contraseña a una Server Action.
2. La Server Action llama a `POST /auth/session` de la API y copia el token a una cookie `HttpOnly`, `SameSite=Lax` y `Secure` en producción.
3. El layout de `/operacion` valida la cookie contra `GET /auth/session` en cada petición; si la API no responde o la sesión no es válida, redirige al acceso.
4. Cerrar sesión borra la cookie y revoca la sesión en Oracle con `DELETE /auth/session`.

El token nunca llega a JavaScript del navegador: la cookie es `HttpOnly`.

Clientes y equipo usan el mismo formulario de correo y contraseña; el servidor envía a cada uno a **Mis pedidos** u **Operación**, respectivamente. La cookie de cliente no concede acceso a `/operacion`. Desde una cotización aceptada, el cliente crea su cuenta con correo y contraseña y entra a **Mis pedidos** sin códigos. El equipo puede preparar una invitación o recuperación asistida; el código por correo se usa solo cuando hay un remitente autorizado. En **Ficha del cliente** el equipo puede preparar la recuperación tras verificar al titular presencialmente, incluso para cuentas creadas sin contraseña. La cotización privada original sigue disponible sin cuenta.

## Diseño

Referencia obligatoria: [`references/guia-visual.md`](references/guia-visual.md).

- Bodoni Moda para titulares (`font-display`) y Montserrat para el resto (`font-sans`), cargadas con `next/font/local` desde `references/marca/03_TIPOGRAFIAS/`.
- Paleta en `globals.css`: `brand-wine`, `brand-pink`, `brand-raspberry` y `brand-cream`.
- Etiquetas visibles, foco marcado y errores con texto, no solo color.
- La apertura de la portada conserva el logo y adelanta una galería editorial de prendas. Las tres fotos temporales se cargan desde sus URL públicas y se identifican como referencias de Pexels. Sus textos, encuadres y enlaces están en `src/features/brand/landing-photos.ts`. Sustituirlas por fotos propias antes de presentar la galería como portafolio de Margret.

## Demo en la nube

La [guía Cloud](../../docs/cloud.md) documenta el despliegue y la conexión de la [demo web](https://margretayala-web.vercel.app) con la API. La web usa las mismas rutas y sesiones: que la demo use PostgreSQL y el entorno local use Oracle es una decisión de la API. Las pruebas de comprobantes en la demo deben usar solo archivos ficticios.

## Verificación

```bash
npm run lint
npm run build
```

1. Levanta la [API](../api/README.md) y abre [el panel](http://localhost:3000/operacion/pedidos). Sin sesión debe ir al acceso; inicia sesión con una cuenta interna de prueba.
2. Pulsa **Nuevo pedido**, elige WhatsApp y registra dos prendas con datos ficticios. Al guardar debe abrirse el detalle.
3. Pulsa **Volver a pedidos**. Comprueba que el nuevo pedido aparece primero, se puede reabrir y no muestra teléfono ni correo en la lista. Si el formulario rechaza el guardado, comprueba que conserva lo ingresado.
4. Abre **Editar pedido** en dos pestañas. Guarda un cambio en la primera y luego intenta guardar otro en la segunda. La segunda debe avisar del conflicto y conservar lo ingresado.
5. Pulsa **Cargar versión actual**. La vista previa no modifica el borrador: solo se reemplaza al pulsar **Reemplazar mi borrador con esta versión**. Aplica la corrección que necesites y guarda otra vez.
6. Repite el recorrido a 360 px sin desplazamiento horizontal. Cierra sesión y verifica que no puedes volver al listado, al detalle ni a la edición sin iniciar sesión.
7. Con sesión, abre el detalle en dos pestañas. Confirma una fecha en la primera y guarda otra fecha en la segunda. Pulsa **Consultar versión actual** y comprueba que se muestran ambas fechas vigentes, se conserva tu selección y solo escribe al pulsar **Guardar fecha de entrega**. Repite el conflicto preparando un retiro y verifica que se conserva hasta pulsar **Retirar confirmación**.
8. Desde el detalle de un pedido ficticio, registra un anticipo de `100 000 COP` y luego otro de `50 000 COP` con una fecha efectiva anterior. Verifica el orden del historial y el total de `150 000 COP`. Anula el segundo con un motivo: debe conservar su posición, mostrar motivo, cuenta y fecha de anulación, y dejar el total en `100 000 COP`. Repite a 360 px por teclado y recarga tras reiniciar la API para comprobar que se conservan los datos.
9. Envía solicitudes ficticias desde `/cotizar` sin sesión: una pidiendo ayuda, otra sin completar medidas y otra con una sola medida. Entra al panel y comprueba que las tres aparecen en **Solicitudes**, que el WhatsApp y las medidas no se muestran en el listado y que el detalle etiqueta la medida como no verificada. Repite a 360 px.
10. En **Cotizaciones**, guarda un borrador con un WhatsApp ficticio y confirma el alta de la ficha. Desde **Clientes**, busca ese número y guarda una medida verificada. Crea otro borrador, confirma la ficha y copia sus medidas verificadas. Edita después la medida en la ficha y comprueba que el segundo borrador conserva la copia.
11. Publica una cotización de prueba, copia su enlace y ábrelo sin sesión. Comprueba que solo al pulsar **Aceptar cotización** aparece la confirmación. Recarga y verifica que se conserva. En el panel, abre la cotización aceptada y revisa el pedido asociado y sus fechas y anticipos.
12. En el enlace aceptado, reporta un abono de prueba con foto o PDF. Revisa el archivo y vuelve a elegirlo para sustituirlo. Simula un fallo de red y comprueba que el reintento conserva los datos y no duplica el reporte. Repite en portátil y en Safari de iPhone y Chrome de Android en dispositivos reales; usa HTTPS para probar la copia automática de Nequi.
13. En **Comprobantes de abono**, abre la evidencia, adjunta una desde un pedido manual y prueba las tres resoluciones. Rechazar o vincular no incrementa el total recibido. Cierra y reabre la recepción desde el detalle y comprueba el comportamiento del mismo enlace del cliente. Sin sesión, la ruta directa al archivo debe rechazar el acceso.

Si la API del puerto `3001` quedó abierta con un build anterior, recompílala y reiníciala antes de probar pedidos. Consulta la [guía de código](../../docs/explicacion-codigo.md) para ver cómo funciona cada paso.

Para verificar la web en modo producción, detén `npm run start` antes de volver a ejecutar `npm run build`. Luego inicia el servidor de nuevo y recarga la pestaña: si queda abierto con el build anterior, puede pedir archivos JavaScript o CSS que ya fueron reemplazados.
