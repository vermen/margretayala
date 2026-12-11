# Margret Design — API

API de Margret Design con NestJS. Solo la API accede a Oracle; el dominio y los casos de uso no dependen del framework ni del motor de base de datos.

## Requisitos

- Node.js 20 o superior.
- Un Oracle accesible: tu Oracle 21c XE o, como alternativa, Docker con Compose.

## Puesta en marcha

Desde `apps/api`:

```bash
npm ci
cp .env.example .env
npm run migrate
npm run dev
```

La API escucha en `http://localhost:3001` y responde en `GET /health` con `{"status":"ok","service":"margret-api"}`. Los puertos `3001` y `3000` no deben coincidir con el `npm run dev` de `apps/web`.

Para la demo de portafolio, consulta la [guía Cloud](../../docs/cloud.md). Usa PostgreSQL con `DATABASE_PROVIDER=postgres`, `POSTGRES_URL` y migraciones independientes. El valor predeterminado sigue siendo `oracle`. `/health/ready` comprueba que la API pueda consultar las tablas de pedidos y sesiones sin exponer datos. La conexión real a Neon se verificó desde la API local y desde la API desplegada en Vercel.

La API se compila como módulos ES. Esto evita que Vercel intente cargar NestJS con `require()`; el arranque y la conexión a Neon se comprobaron con Node 24.

## Variables de entorno

El archivo `apps/api/.env` no se versiona. `apps/api/.env.example` documenta las claves.

| Variable | Valor por defecto | Uso |
| --- | --- | --- |
| `PORT` | `3001` | Puerto HTTP de la API. |
| `WEB_ORIGIN` | `http://localhost:3000` | Origen permitido por CORS; la cookie viaja con credenciales. |
| `ORACLE_APP_USER` | — | Usuario de aplicación; debe coincidir con `ORACLE_APP_USER` del `.env` raíz. |
| `ORACLE_APP_PASSWORD` | — | Contraseña del usuario; debe coincidir con `ORACLE_APP_PASSWORD`. |
| `ORACLE_CONNECT_STRING` | `localhost:1521/XEPDB1` | Cadena de conexión; usa `localhost:1521/FREEPDB1` si trabajas con el Compose alternativo. |
| `SESSION_COOKIE_NAME` | `margret_session` | Nombre de la cookie HTTP-only de sesión. |
| `SESSION_TTL_HOURS` | `12` | Vigencia de la sesión en horas. |
| `QUOTE_LINK_SECRET` | — | Clave aleatoria persistente de al menos 32 caracteres, necesaria para habilitar los enlaces privados. No se debe compartir ni versionar; cambiarla invalida los enlaces emitidos. |
| `CUSTOMER_ACCESS_SECRET` | — | Clave aleatoria persistente e independiente (al menos 32 caracteres) para los códigos de Mis pedidos. |
| `CUSTOMER_EMAIL_API_KEY`, `CUSTOMER_EMAIL_FROM` | — | Credenciales y remitente con dominio verificado para el correo transaccional. |
| `CUSTOMER_EMAIL_TEST_OUTBOX` | — | Directorio privado ya creado, fuera del repositorio, para códigos ficticios. Se ignora en producción. |
| `NODE_ENV` | — | Con `production`, la cookie se marca `Secure`. |

## Oracle 21c existente

Este proyecto usa tu Oracle 21c XE instalado **nativamente en Windows** (`C:\app\verme\product\21c\dbhomeXE`, servicios `OracleServiceXE` y `OracleOraDB21Home1TNSListener`). SQL Developer, la API y la base están en la misma máquina, así que todos apuntan al mismo listener `localhost:1521`; no hace falta VM, Docker ni reenvío de puertos.

En `apps/api/.env`:

```bash
ORACLE_APP_USER=<usuario-de-aplicacion>
ORACLE_APP_PASSWORD=<contraseña-del-usuario>
ORACLE_CONNECT_STRING=localhost:1521/XEPDB1
```

Ajusta `ORACLE_CONNECT_STRING` al servicio o SID de tu base. En Oracle 21c XE el PDB habitual es `XEPDB1`; si conectas al contenedor raíz, usa `localhost:1521/XE`. `FREEPDB1` corresponde únicamente a la imagen Docker alternativa.

Si aún no existe el usuario de aplicación, créalo una vez desde SQL Developer conectado como SYSDBA al SID `XE`:

```sql
ALTER SESSION SET CONTAINER = XEPDB1;
CREATE USER margret IDENTIFIED BY "<contraseña-ficticia>";
GRANT CONNECT, RESOURCE TO margret;
ALTER USER margret QUOTA UNLIMITED ON USERS;
```

Las migraciones y las tablas se crean en el esquema de ese usuario. Las credenciales viven solo en `apps/api/.env` y en el `.env` de la raíz, ambos ignorados por Git. Nunca versionar esos archivos ni pegar secretos en la documentación.

## Oracle local con Docker (alternativa)

Si no se dispone de una base existente, desde la raíz del repositorio:

```bash
cp .env.example .env
docker compose up -d oracle
docker compose ps
```

El contenedor crea el usuario de aplicación, el servicio `FREEPDB1` y el volumen `oracle-data`. La base queda disponible en `localhost:1521` cuando el estado de salud es `healthy`. No levantes este contenedor si el Oracle 21c ya ocupa el puerto `1521`. Para detenerlo sin borrar datos, `docker compose stop oracle`; para borrar también el volumen, `docker compose down -v`.

## Migraciones

`apps/api/migrations/` contiene SQL versionado; `npm run migrate` aplica en orden los archivos pendientes y registra cada uno en `schema_migrations`.

```bash
npm run migrate
```

La migración `001_staff_accounts_and_sessions.sql` crea las cuentas internas y las sesiones del panel.
La `002_orders_and_items.sql` crea los pedidos y sus líneas; la `003_order_text_constraints.sql` refuerza las reglas de texto obligatorio.
La `004_order_confirmation_and_advances.sql` agrega la fecha confirmada y la tabla de anticipos sin copiar ni modificar la fecha solicitada de los pedidos existentes.
La `005_quote_requests.sql` crea la tabla de solicitudes de cotización, sin modificar pedidos ni anticipos.
La `006_customers_and_quote_drafts.sql` agrega las fichas internas y los borradores de cotización. Los pedidos anteriores conservan sus datos y quedan sin ficha hasta que el equipo los vincule.
La `007_quote_publications.sql` agrega las versiones publicadas, su contenido inmutable y la marca manual de envío.
La `008_quote_acceptances.sql` guarda una aceptación por cotización y amplía la descripción de las prendas a 800 caracteres para conservar el texto aceptado al crear el pedido.
La `011_customer_access.sql` agrega cuentas, invitaciones, códigos y sesiones de clientes sin cambiar las cuentas del equipo ni los pedidos existentes.
La `012_customer_passwords.sql` agrega el hash de contraseña y el control de intentos de ingreso de clientes. Las cuentas previas sin contraseña conservan sus pedidos y pueden configurar una mediante recuperación asistida.
La `013_quote_acceptance_invitation_email.sql` guarda en la aceptación el correo que el cliente comparte; es opcional y no crea cuenta por sí solo.
La `014_quote_request_garment_type.sql` agrega el tipo de prenda a las solicitudes para pedir solo las medidas que corresponden; las solicitudes anteriores conservan sus tres medidas.

## Mis pedidos

- Desde el enlace privado de una cotización aceptada, `POST /public/quotes/:token/acceptance-account` recibe `email` y `password`, crea la cuenta de la ficha dueña de la aceptación y devuelve una sesión. Rechaza cuentas existentes, correos de otra ficha y correos distintos al compartido en la aceptación. La web guarda la sesión y abre **Mis pedidos**.
- Para pruebas locales, configura `CUSTOMER_ACCESS_SECRET` y `CUSTOMER_EMAIL_TEST_OUTBOX` y reinicia la API. Usa solo fichas y correos ficticios: el directorio de salida contiene los códigos de prueba y debe mantenerse privado. Bórralos cuando termines.
- Para correo real, configura un remitente con dominio verificado y la clave correspondiente de [Resend](https://resend.com/docs/knowledge-base/account-quotas-and-limits), después de validar que el plan gratuito cubra el volumen. No se necesitan esas credenciales para las pruebas locales.
- La invitación o recuperación vence a las 48 horas, el código a los 10 minutos. Hay hasta cinco intentos por código y cinco envíos en 24 horas por acceso, separados por dos minutos. La recuperación confirmada sustituye la contraseña y revoca las sesiones anteriores.
- `POST /customer-access/codes` recibe el token de activación o recuperación; `POST /customer-access/complete-link` verifica el token y el código, guarda el hash de la nueva contraseña y concede una sesión. `POST /customer-access/session` recibe correo y contraseña y no utiliza el buzón. Se permiten hasta cinco fallos por cuenta en una ventana de 15 minutos.
- Para ejecutar la prueba de integración con Oracle local ya migrado, usa `TEST_CUSTOMER_ACCESS_ORACLE=1` al ejecutar `npm test`. La prueba usa fichas ficticias, simula el correo y elimina sus registros al terminar.

## Alta de cuentas internas

Las cuentas se crean fuera del panel con un script que pide la contraseña por consola (sin mostrarla) y guarda solo su hash scrypt:

```bash
npm run create-staff -- --email=operaciones@example.com
```

La contraseña debe tener al menos 12 caracteres. Si ya existe una cuenta con el correo, el script falla sin sobrescribirla. Para automatizar el alta, `STAFF_PASSWORD` evita la pregunta interactiva; no guardes ese valor en archivos versionados.

Una cuenta se crea activa. Para revocarla se desactiva desde SQL:

```sql
UPDATE staff_accounts SET is_active = 0 WHERE email = 'operaciones@example.com';
```

Las sesiones abiertas de una cuenta desactivada dejan de conceder acceso en la siguiente petición.

## Sesiones

| Método y ruta | Cuerpo | Respuesta |
| --- | --- | --- |
| `POST /auth/session` | `{"email":"...","password":"..."}` | `200` con `{"account":{"id","email"},"expiresAt"}` y cookie HTTP-only. |
| `GET /auth/session` | — | `200` con `{"account":{"id","email"}}`; `401` sin sesión válida. |
| `DELETE /auth/session` | — | `204`; revoca la sesión en Oracle y borra la cookie. |

El navegador nunca recibe el identificador de sesión en el cuerpo ni en JavaScript: solo viaja en la cookie `HttpOnly`, `SameSite=Lax`, con `Secure` en producción. La base guarda el hash SHA-256 del token. Una sesión vencida o de una cuenta desactivada no concede acceso.

## Pedidos

| Método y ruta | Respuesta |
| --- | --- |
| `POST /orders` | `201` con el pedido creado; `400` si el cuerpo no es válido. |
| `GET /orders` | `200` con hasta 50 pedidos, del más reciente al más antiguo. Solo incluye `id`, `customerName`, `source`, `confirmedDate` y `createdAt`. |
| `GET /orders/:id` | `200` con el pedido y sus líneas en orden; `404` si no existe. |
| `PUT /orders/:id` | `200` con el pedido actualizado; `400` si el cuerpo o la versión no son válidos, `404` si no existe y `409` si la versión ya cambió. |
| `PATCH /orders/:id/confirmed-date` | `200` con el pedido actualizado; `400` si la fecha o la versión no son válidas, `404` si no existe y `409` si la versión ya cambió. |

Todas las rutas requieren una cookie de sesión válida (`401` sin ella) y las respuestas exitosas de pedidos usan `Cache-Control: no-store`. Para crear un pedido, envía `customerName`, al menos uno de `customerPhone` o `customerEmail`, `source` y un arreglo `items` con `description` y `quantity` por línea. `requestedDate` es opcional; se valida como fecha de calendario y se guarda como texto `YYYY-MM-DD` para que no cambie según la zona horaria. La API asigna el identificador y guarda cabecera y líneas en una sola transacción.

Para editar, envía el pedido completo con la `version` numérica obtenida del detalle. La API reemplaza las prendas, incrementa la versión y actualiza `updatedAt` sin cambiar `id` ni `createdAt`. Si devuelve `409`, vuelve a consultar el detalle antes de decidir qué cambios aplicar; no se realizó ninguna escritura.

Para confirmar o cambiar la entrega, envía `confirmedDate` como `YYYY-MM-DD` y la `version` actual. Solo se admiten fechas desde hoy en `America/Bogota`. Para retirar la confirmación, envía `confirmedDate: null` explícitamente. Esta ruta actualiza la misma versión que la edición general, sin modificar `requestedDate` ni las prendas.

### Anticipos

| Método y ruta | Respuesta |
| --- | --- |
| `GET /orders/:id/advances` | `200` con `{ advances, totalReceivedCop }`; `404` si el pedido no existe. |
| `POST /orders/:id/advances` | `201` con el anticipo registrado; `400` si el cuerpo no es válido y `404` si el pedido no existe. |
| `POST /orders/:id/advances/:advanceId/void` | `200` con el anticipo anulado; `400` por motivo inválido, `404` si no existe en ese pedido y `409` si ya estaba anulado. |

Para registrar, envía `amountCop` entero positivo (hasta `999999999999`), `paidDate` en formato `YYYY-MM-DD` no posterior a hoy en Bogotá y `method`: `cash`, `bank_transfer`, `digital_wallet` u `other`. No hace falta confirmar la entrega y el registro no cambia la versión del pedido. El historial va de la fecha efectiva más reciente a la más antigua, con desempate por fecha de registro e ID descendentes. El total suma solo anticipos activos y es `0` cuando no hay ninguno.

Para anular, envía `voidReason` con un motivo no vacío (hasta 500 bytes UTF-8). La API obtiene `voidedByStaffId` de la sesión y registra `voidedAt` en el servidor. La anulación no es un reembolso: conserva el pago en el mismo lugar del historial, pero lo excluye del total.

## Solicitudes de cotización

| Método y ruta | Acceso | Respuesta |
| --- | --- | --- |
| `POST /quote-requests` | Público | `201` con `{"received":true}`; `400` si los datos no son válidos. |
| `GET /quote-requests` | Sesión interna | `200` con el listado, sin WhatsApp ni medidas. |
| `GET /quote-requests/:id` | Sesión interna | `200` con el detalle; `404` si no existe. |

Para enviar, indica `whatsapp`, `description` y `measurementPreference` (`share` o `help`). Con `share`, `bustCm`, `waistCm` y `hipCm` son independientes y opcionales. Las medidas recibidas no están verificadas y enviar la solicitud no crea un pedido.

## Fichas internas y borradores

Todas estas rutas exigen sesión interna.

| Método y ruta | Uso |
| --- | --- |
| `GET /customers/by-whatsapp/:whatsapp` | Buscar por WhatsApp normalizado. |
| `GET /customers/:id` / `PUT /customers/:id` | Consultar o actualizar nombre, WhatsApp y medidas verificadas. Para actualizar, envía la `version` que consultaste. |
| `POST /quotes` | Guardar un borrador con `customerChoice` (`new` o ID de ficha), `customerName`, `whatsapp`, `description`, `priceCop` entero, `validUntil` y `measurementSource` (`none`, `entered` o `verified`). `requestId` y `orderId` son opcionales. |
| `GET /quotes` / `GET /quotes/:id` | Consultar borradores y su detalle. |

Para crear o vincular ficha desde un pedido nuevo, incluye `customerChoice` en `POST /orders`; el teléfono del pedido debe ser el WhatsApp de la ficha. Omitirlo conserva el flujo anterior. Las cotizaciones no modifican las fechas ni los anticipos del pedido, y copiar medidas de la ficha no las vincula dinámicamente al borrador.

### Publicación y consulta privada

- Con sesión interna: `PUT /quotes/:id/draft` actualiza descripción, precio y vigencia usando la `revision` actual. `POST /quotes/:id/publication` recibe la `revision` para publicar; repetirlo con la misma revisión no crea otra versión. `GET /quotes/:id/publication` devuelve la última versión publicada y su estado.
- `POST /quotes/:id/publication/:version/sent` registra únicamente que el equipo marcó el envío en WhatsApp. La API no envía mensajes ni verifica entregas.
- Sin sesión: `GET /public/quotes/:token` solo muestra descripción, precio, vigencia y versión si el enlace firmado es válido y vigente. No incluye datos internos ni guarda respuestas en caché. No guardar tokens ni URLs privadas en logs.
- Sin sesión: `POST /public/quotes/:token/accept` recibe `{"confirm":true}`. Devuelve `200` si la aceptación quedó registrada o ya existía para esa versión, `409` si la versión venció o fue reemplazada y `404` si el enlace no existe. La aceptación crea o vincula el pedido en la misma transacción y no modifica fechas ni anticipos.

## Pruebas

```bash
npm test
```

Las pruebas unitarias cubren sesiones, hash de contraseñas, validación de pedidos y ausencia de contactos en el resumen. Para verificar contra Oracle 21c o el contenedor, usa datos ficticios: crea un pedido con dos prendas, consulta el detalle y comprueba que el listado lo presenta primero sin teléfono ni correo. El recorrido de navegador está en el [README web](../web/README.md#verificación).

## Verificación manual

```bash
npm run build
npm start
curl http://localhost:3001/health

curl -i -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"operaciones@example.com","password":"<contraseña-ficticia>"}' \
  http://localhost:3001/auth/session

curl -i -b cookies.txt http://localhost:3001/auth/session

curl -i -X DELETE -b cookies.txt http://localhost:3001/auth/session
curl -i -b cookies.txt http://localhost:3001/auth/session   # 401 tras cerrar sesión
```

No registrar contactos, contraseñas ni identificadores de sesión en logs.
