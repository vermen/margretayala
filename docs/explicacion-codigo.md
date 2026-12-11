# Margret Ayala: el código explicado línea por línea

Versión de lectura del proyecto real. La spec es el contrato; este documento es la traducción a código.

La spec de pedidos manuales define **qué** se construye y **por qué**. Este documento explica **cómo está escrito**, en el orden en que se implementó.

## Cómo leer este documento

- El orden de las secciones **no** es el orden de las carpetas. Es el orden de construcción: configuración, entrada, módulos, infraestructura local y verificación.
- Los pasos 1 a 3 conservan sus fragmentos numerados. Los pasos 4 a 8 enlazan al código fuente y explican las funciones y bloques que intervienen en cada recorrido.
- Los identificadores están en inglés; los textos de interfaz y los mensajes, en español.
- Los fragmentos numerados son una fotografía del paso explicado. Para ver la versión vigente, abre el archivo del repositorio.
- Cuando un archivo lo genera una herramienta (`package-lock.json`), se explica qué es y por qué no se edita a mano.

## Spec 10 — Mis pedidos

- [`customer-orders.service.ts`](../apps/api/src/modules/customer-access/customer-orders.service.ts) parte de la ficha asociada a la sesión y lee precio y descripción de la publicación aceptada. Los comprobantes pendientes no cuentan como dinero recibido.
- Las rutas de comprobantes verifican sesión y propiedad antes de procesar el archivo y vuelven a verificar propiedad y recepción dentro de la transacción. El historial de la clienta no incluye archivos ni identificadores internos del equipo.
- [`CustomerPaymentPanel`](../apps/web/src/features/advance-reports/customer-payment-panel.tsx) comparte Nequi y el formulario entre el enlace y el portal. Tras un envío, la vista refresca el historial sin volver al enlace.
- La ficha se actualiza con control de versión y WhatsApp único. El cambio de contraseña verifica la actual y revoca las otras sesiones sin cerrar esta.

## Spec 05 — Enlace del cliente

- [`c/[token]/page.tsx`](../apps/web/src/app/c/%5Btoken%5D/page.tsx) consulta la cotización sin caché. Solo muestra **Reportar abono** tras la aceptación, mientras el pedido admite reportes. La ruta de carga del servidor web transmite el multipart a la API con un límite de tamaño; el pedido se identifica en la API a partir del enlace, no de campos del navegador.
- [`report-advance-form.tsx`](../apps/web/src/features/advance-reports/report-advance-form.tsx) conserva el monto, la fecha, el medio y la clave de envío en la pestaña para reintentar. La evidencia se mantiene en memoria y la vista previa es local. Si se recarga la pestaña, el formulario pide seleccionar el archivo de nuevo.
- [`evidence-camera.tsx`](../apps/web/src/features/advance-reports/evidence-camera.tsx) solicita solo video al pulsar **Tomar foto**, captura un JPEG para revisar antes de enviar y libera la cámara al cerrar. Si el dispositivo no tiene cámara o no da permiso, **Elegir foto o PDF** sigue disponible por separado.
- [`nequi-settings.ts`](../apps/web/src/features/advance-reports/nequi-settings.ts) lee el titular, destino y archivo oficial opcional desde la configuración del servidor web. El QR se sirve sin caché solo tras comprobar que el enlace está aceptado y la recepción abierta. No se usa el teléfono de otros flujos como destino.

### Revisión en el panel

- [`order-advance-reports.tsx`](../apps/web/src/features/advance-reports/order-advance-reports.tsx) presenta una tabla de monto, fecha, estado y acción. [`reports-table.tsx`](../apps/web/src/features/advance-reports/reports-table.tsx) abre solo el comprobante seleccionado; los datos de auditoría se consultan aparte. El historial de anticipos se consulta una vez para mostrar el total recibido y para ofrecer solo registros activos al vincular.
- [`staff-report-actions.ts`](../apps/web/src/features/advance-reports/staff-report-actions.ts) envía la resolución o el cambio de recepción con la sesión interna. Tras guardar, actualiza el detalle para reflejar el resultado y el total. Un reporte confirmado conserva los datos originales aunque se haya corregido el pago al registrar el anticipo.
- La [ruta de evidencia](../apps/web/src/app/operacion/%28panel%29/pedidos/%5BorderId%5D/comprobantes/%5BreportId%5D/route.ts) transmite solo imágenes o PDF autorizados para el pedido, sin caché. Las imágenes se pueden abrir y los PDF se descargan.

## Spec 06 — Recorridos separados

- [`incoming-orders.tsx`](../apps/web/src/features/orders/incoming-orders.tsx) usa el vínculo entre solicitud, cotización y pedido para que una solicitud cotizada no reaparezca como nueva. La API interna permite filtrar las cotizaciones por pedido o solicitud sin cargar contactos ni medidas.
- [`recent-orders.tsx`](../apps/web/src/features/orders/recent-orders.tsx) agrupa pedidos por el identificador de ficha incluido en la consulta interna. Conserva el orden de registro, no mezcla homónimos ni fusiona pedidos, y mantiene teléfonos, correos y prendas fuera del listado.
- [`staff-quotes.ts`](../apps/web/src/features/quotes/staff-quotes.ts) comprueba el identificador del vínculo incluso si la API ignora el filtro. Si el listado antiguo omite los vínculos, consulta los detalles en grupos pequeños y filtra por el identificador exacto. Si no puede verificar alguno, no lo interpreta como un caso nuevo.
- [`order-workspace.tsx`](../apps/web/src/features/orders/order-workspace.tsx) abre una sola sección según el enlace elegido y conserva el trabajo de los formularios al alternar. El detalle comparte una consulta de abonos y otra de comprobantes entre el resumen y **Pagos**.
- En el [enlace del cliente](../apps/web/src/app/c/%5Btoken%5D/page.tsx), el formulario de comprobante se abre a demanda después de aceptar. No se muestran menús internos ni se agregan cuentas de clientes.

## Spec 07 — Medidas y legibilidad

- [`quote-request-form.tsx`](../apps/web/src/features/quote-requests/quote-request-form.tsx) usa la opción declarada para nombrar el mismo contorno en centímetros como pecho o busto. La opción «Prefiero no indicar» usa un rótulo neutro.
- La migración `010_quote_request_measurement_profile.sql` añade un campo opcional solo a la solicitud. El detalle de la cotización vinculada lo lee de esa solicitud; las medidas históricas no se reescriben. Los listados y el enlace público no incluyen esta opción.
- El formulario usa `/quote-requests/with-measurements` para que un servidor anterior no acepte la solicitud descartando la opción nueva. La ruta anterior sigue disponible para formularios previos.

### Enlace de cotización en local

- La web usa `PUBLIC_WEB_URL` para construir el enlace y la API necesita `QUOTE_LINK_SECRET` para firmarlo. El botón **Generar enlace de cotización** también funciona en `http://localhost:3000`, pero **Compartir por WhatsApp** solo aparece cuando el origen no es local. Para compartir fuera del equipo se necesita el dominio HTTPS real.
- En local, **Ver como cliente** sustituye a **Copiar enlace**. La pantalla privada muestra un regreso a **Pedidos** solo con configuración local y sesión del equipo válida; para el cliente solo hay un regreso a la tienda. Las pantallas internas usan el regreso a **Pedidos** del encabezado común.
- La regla `workflow-type` refuerza Bodoni en títulos del panel y de las pantallas de cotización sin modificar la portada.

## Spec 08 — Mis pedidos

- [`vista-previa/mis-pedidos/page.tsx`](../apps/web/src/app/vista-previa/mis-pedidos/page.tsx) aporta datos ficticios, sin sesión ni consultas a la API. En producción responde 404.
- [`customer-orders.tsx`](../apps/web/src/features/customer-orders/customer-orders.tsx) comparte la bienvenida, el monograma original **MA** en la cabecera y el recorte de la vitrina de la página 17 entre la maqueta y la vista privada. Las tarjetas se abren con teclado; el pedido que habilitó la invitación queda en la lista principal.
- [`customer-access.service.ts`](../apps/api/src/modules/customer-access/customer-access.service.ts) comprueba el abono activo y serializa la activación, recuperación e intentos de ingreso por ficha. Guarda hashes de enlaces, códigos, contraseñas y sesiones. Al recuperar el acceso, sustituye la contraseña, actualiza el correo sin duplicar la ficha y revoca las sesiones anteriores.
- [`actions.ts`](../apps/web/src/features/auth/actions.ts) gestiona el formulario compartido de correo y contraseña. Según la credencial validada, abre **Operación** o **Mis pedidos** con la cookie de esa área. El ingreso habitual no solicita códigos.
- [`customer-orders.service.ts`](../apps/api/src/modules/customer-access/customer-orders.service.ts) une cada consulta de pedidos a la sesión de cliente. La proyección solo incluye prendas, fecha acordada, precio de la publicación aceptada y abonos no anulados. [`customer-session.ts`](../apps/web/src/features/customer-orders/customer-session.ts) conserva la sesión en una cookie HTTP-only separada de la del equipo.

## Spec 09 — Cómo pasará de local a la nube

- El navegador seguirá hablando solo con la web. La web usa `API_URL` para hablar con la API; solo la API conecta a la base. `PUBLIC_WEB_URL` es el origen visible que la web usa al construir enlaces privados.
- [`database.module.ts`](../apps/api/src/infrastructure/database/database.module.ts) selecciona el proveedor. Oracle sigue siendo el predeterminado; la demo activa PostgreSQL explícitamente. [`postgres-database.ts`](../apps/api/src/infrastructure/database/postgres-database.ts) conserva la interfaz SQL de los repositorios y los límites de transacción. Adapta parámetros con nombre, fechas, números y archivos binarios sin interpolar datos en el SQL.
- Las [migraciones PostgreSQL](../apps/api/migrations/postgres/) se aplican con [`migrate-postgres.ts`](../apps/api/src/tools/migrate-postgres.ts) a un esquema nuevo. [`seed-postgres-demo.ts`](../apps/api/src/tools/seed-postgres-demo.ts) crea los datos ficticios de Luis y Operación sin sobrescribir credenciales existentes. No leen ni modifican el Oracle local.
- `/health` confirma que la API arrancó; `/health/ready` verifica que puede consultar el esquema. La [prueba aislada](../apps/api/src/infrastructure/database/postgres-demo.integration.spec.ts) ejecuta migraciones y recorridos contra PostgreSQL en memoria. Después se aplicó ese esquema en Neon y se verificaron ambos ingresos y el rechazo de permisos cruzados tanto desde la API local como desde la desplegada en Vercel. La web de Vercel permite consultar pedidos, abrir una cotización sin sesión, adjuntar un comprobante ficticio y abrirlo como equipo. No se escribió en Oracle; ver la [guía Cloud](cloud.md).
- Publicar `main` en GitHub sube el código y su historial, pero no inicia ni configura la web, la API o la base. Las credenciales de la demo se configurarán aparte y serán independientes de las de desarrollo.
- [`upload-limits.ts`](../apps/web/src/features/advance-reports/upload-limits.ts) aplica el tope de 4 MiB a fotos y PDF cuando la web se compila en modo demo. La validación del formulario y el servidor usan ese límite; el recorrido local mantiene el tope original.
- La API usa ESM (`"type": "module"` en [`apps/api/package.json`](../apps/api/package.json)). En el primer despliegue, Vercel intentó cargar NestJS con `require()` y falló antes de abrir conexiones. Los scripts de migración resuelven sus archivos respecto a `import.meta.url`; las dependencias CommonJS que lo necesitan mantienen su importación compatible.
- [`process-evidence.ts`](../apps/api/src/modules/advance-reports/infrastructure/process-evidence.ts) ejecuta el procesador de comprobantes en un hilo separado con límites de tiempo, memoria y concurrencia. El hilo se inicia desde ese mismo módulo, que ya forma parte del despliegue, en vez de un archivo adicional. Una foto inválida recibe 400; si el hilo no puede arrancar o completar el trabajo, devuelve 503 y la API registra solo un código de diagnóstico, sin guardar ni registrar el contenido del archivo.

## Estado de la spec 01

| Paso | Qué construye | Estado |
| --- | --- | --- |
| 1 | Base ejecutable: API, salud, Compose y entorno | Implementado |
| 2 | Cuentas y sesiones | Implementado |
| 3 | Acceso web y protección del panel | Implementado y verificado |
| 4 | Registro persistente en Oracle | Implementado y verificado |
| 5 | Alta y detalle en la web | Implementado y verificado |
| 6 | Lista de pedidos | Implementado y verificado |
| 7 | Edición con control de versión en la API | Implementado y verificado |
| 8 | Formulario de edición y resolución de conflictos | Implementado y verificado |

---

# Paso 1 — Base ejecutable

**Objetivo del paso.** Tener una API que arranca, responde a una comprobación de salud y corre en un puerto distinto al de la web. Además, dejar preparado el Oracle local con Compose y documentar cómo levantarlo, sin versionar secretos.

**Qué sí incluye este paso.** Un paquete `apps/api` ejecutable, un endpoint `GET /health`, CORS restringido al origen de la web, `compose.yaml` para Oracle, `.env.example` y la guía de arranque.

**Qué no incluye.** No hay autenticación, ni conexión a Oracle desde la API, ni migraciones, ni tablas. El dominio de pedidos empieza en el paso 4.

---

## 1.1. `apps/api/package.json`

**Propósito.** Declarar el paquete de la API: comandos de trabajo y dependencias exactas. Es el contrato entre la máquina y el equipo.

```json
   1: {
   2:   "name": "api",
   3:   "version": "0.1.0",
   4:   "private": true,
   5:   "scripts": {
   6:     "dev": "nest start --watch",
   7:     "build": "nest build",
   8:     "start": "node dist/main.js",
   9:     "test": "vitest run",
  10:     "migrate": "npm run build && node dist/tools/migrate.js",
  11:     "create-staff": "npm run build && node dist/tools/create-staff-account.js"
  12:   },
  13:   "dependencies": {
  14:     "@nestjs/common": "12.6.3",
  15:     "@nestjs/core": "12.6.3",
  16:     "@nestjs/platform-express": "12.6.3",
  17:     "oracledb": "^6.10.0",
  18:     "reflect-metadata": "0.2.2",
  19:     "rxjs": "7.8.2"
  20:   },
  21:   "devDependencies": {
  22:     "@nestjs/cli": "12.0.15",
  23:     "@types/express": "^5.0.6",
  24:     "@types/node": "^26.6.11",
  25:     "@types/oracledb": "^26.0.1",
  26:     "typescript": "~6.0.2",
  27:     "vitest": "^3.2.7"
  28:   }
  29: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–4 | Identidad del paquete: nombre `api`, versión inicial y `private` para que nunca se publique por accidente en un registro público. |
| 5–12 | Scripts. `dev` arranca Nest con recarga en caliente; `build` compila con el CLI de Nest; `start` ejecuta el resultado compilado; `test` corre las pruebas con Vitest; `migrate` compila y aplica las migraciones; `create-staff` compila y abre el alta de cuentas internas. |
| 13–20 | Dependencias de ejecución: el núcleo de Nest (`core`), los decoradores y utilidades (`common`), el adaptador HTTP sobre Express (`platform-express`), el controlador oficial de Oracle (`oracledb`), `reflect-metadata` para que funcionen los decoradores y `rxjs` como dependencia de Nest. |
| 21–28 | Dependencias de desarrollo: el CLI de Nest, los tipos de Express y Node, los tipos de `oracledb`, TypeScript y Vitest. La tilde en `~6.0.2` permite parches de esa misma menor, no saltar de versión. |
| 29 | Cierre del JSON. |

**Por qué `oracledb` y `vitest` aparecen aquí.** `oracledb` es dependencia de ejecución porque la API abre el pool en tiempo de petición; `vitest` es de desarrollo porque solo se usa al probar. En `dependencies` no se usa `^` para Nest, pero sí para `oracledb`: el archivo de bloqueo fija la versión exacta en cualquier caso.

## 1.2. `apps/api/package-lock.json`

**Propósito.** Congelar el árbol completo de dependencias resueltas: versiones, integridad y origen.

No se explica línea por línea porque lo genera `npm install` y no se edita a mano. Su presencia es lo que permite usar `npm ci`, que instala exactamente lo declarado en el bloqueo en lugar de recalcular versiones. Versionar este archivo evita que dos personas compilen con dependencias distintas.

## 1.3. `apps/api/tsconfig.json`

**Propósito.** Reglas de TypeScript para toda la API: módulos, decoradores, salida y estricto.

```json
   1: {
   2:   "compilerOptions": {
   3:     "module": "nodenext",
   4:     "moduleResolution": "nodenext",
   5:     "target": "ES2023",
   6:     "lib": ["ES2023"],
   7:     "declaration": true,
   8:     "removeComments": true,
   9:     "emitDecoratorMetadata": true,
10:     "experimentalDecorators": true,
11:     "allowSyntheticDefaultImports": true,
12:     "esModuleInterop": true,
13:     "sourceMap": true,
14:     "outDir": "./dist",
15:     "rootDir": "./src",
16:     "types": ["node"],
17:     "incremental": true,
18:     "skipLibCheck": true,
19:     "strict": true,
20:     "noImplicitAny": true,
21:     "forceConsistentCasingInFileNames": true,
22:     "noFallthroughCasesInSwitch": true
23:   }
24: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 3–4 | Módulos y resolución `nodenext`: la API corre en Node real, no en un navegador ni en un empaquetador. Por eso las importaciones internas llevan extensión `.js`. |
| 5–6 | Objetivo y librerías ES2023. |
| 7–8 | Emite archivos `.d.ts` y borra los comentarios del resultado compilado. |
| 9–10 | Activa los decoradores que Nest usa en clases y módulos, e incluye metadatos de tipos para que la inyección de dependencias sepa qué construir. |
| 11–12 | Interoperabilidad con paquetes CommonJS, lo que evita errores al importar Express y utilidades heredadas. |
| 13–15 | Mapas de código para depurar contra el fuente, salida en `dist` y raíz en `src`. |
| 16–18 | Tipos de Node, compilación incremental para no recompilar todo y sin revisar los tipos internos de las dependencias. |
| 19–22 | Modo estricto, prohibición de `any` implícito, nombres de archivo con mayúsculas consistentes y `switch` sin caídas silenciosas. |
| 24 | Cierre. |

**Detalle que confunde a menudo.** El archivo de TypeScript importa `./app.module.js` aunque el archivo real sea `app.module.ts`. Con resolución `nodenext` esa ruta se refiere al **resultado compilado**, y es justo lo que Node encontrará en `dist`. No es un error: es el formato que exige este modo.

## 1.4. `apps/api/tsconfig.build.json`

**Propósito.** Variante de compilación que excluye pruebas y artefactos para no empaquetarlos.

```json
   1: {
   2:   "extends": "./tsconfig.json",
   3:   "exclude": ["node_modules", "dist", "test", "**/*.spec.ts", "**/*.test.ts", "**/__tests__/**"]
   4: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 2 | Hereda todas las reglas de `tsconfig.json`: no duplica configuración. |
| 3 | Excluye dependencias, la salida anterior, la carpeta de pruebas y cualquier archivo `*.spec.ts`, `*.test.ts` o carpeta `__tests__`. El CLI de Nest usa este archivo al compilar: las pruebas no deben viajar a `dist`. |
| 4 | Cierre. |

## 1.5. `apps/api/nest-cli.json`

**Propósito.** Indicar al CLI de Nest dónde está el código fuente y cómo limpiar antes de compilar.

```json
   1: {
   2:   "$schema": "https://json.schemastore.org/nest-cli",
   3:   "collection": "@nestjs/schematics",
   4:   "sourceRoot": "src",
   5:   "compilerOptions": {
   6:     "deleteOutDir": true
   7:   }
   8: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 2 | Esquema para que el editor valide y autocomplete este archivo. |
| 3 | Colección de plantillas que usa el CLI para generar código. |
| 4 | La raíz del código es `src`; así `nest build` sabe qué compilar. |
| 5–6 | Antes de compilar, borra `dist`. Evita que queden archivos viejos de módulos que ya no existen. |
| 8 | Cierre. |

## 1.6. `apps/api/src/main.ts`

**Propósito.** Punto de entrada: crear la aplicación, permitir el origen de la web y escuchar en un puerto.

```ts
   1: import { NestFactory } from "@nestjs/core";
   2: import { AppModule } from "./app.module.js";
   3: import { loadEnvironment } from "./configuration/environment.js";
   4: 
   5: async function bootstrap() {
   6:   loadEnvironment();
   7: 
   8:   const app = await NestFactory.create(AppModule);
   9:   app.enableCors({
  10:     origin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
  11:     credentials: true,
  12:   });
  13:   await app.listen(process.env.PORT ?? 3001);
  14: }
  15: 
  16: void bootstrap();
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–3 | Importa la fábrica de Nest, el módulo raíz y la carga de `.env`. |
| 5 | `bootstrap` es asíncrona porque crear y escuchar requieren esperar. |
| 6 | Carga `apps/api/.env` si existe. Las variables reales del entorno tienen prioridad; el archivo solo cubre el desarrollo local. |
| 8 | Construye la aplicación a partir de `AppModule`, que a su vez registra los módulos hijos. |
| 9–12 | Habilita CORS solo para el origen de la web, leído de `WEB_ORIGIN` con `http://localhost:3000` por defecto. `credentials: true` permite enviar la cookie de sesión que ya usa el paso 2. |
| 13 | Escucha en `PORT` o, si no existe, en `3001`. La web usa `3000`: nunca deben coincidir. |
| 16 | Ejecuta el arranque. `void` marca explícitamente que no se espera el resultado en el nivel superior. |

**Por qué importa el puerto.** Si la API usara `3000`, chocaría con `next dev`. El paso fija esa separación desde el inicio para no descubrirla cuando ya haya dos procesos peleando por el mismo puerto.

## 1.7. `apps/api/src/app.module.ts`

**Propósito.** Módulo raíz: el único lugar donde se declaran los módulos que componen la API.

```ts
   1: import { Module } from "@nestjs/common";
   2: import { DatabaseModule } from "./infrastructure/database/database.module.js";
   3: import { AuthModule } from "./modules/auth/auth.module.js";
   4: import { HealthModule } from "./modules/health/health.module.js";
   5: 
   6: @Module({
   7:   imports: [DatabaseModule, AuthModule, HealthModule],
   8: })
   9: export class AppModule {}
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–4 | Importa el decorador `Module`, el módulo global de base de datos, el módulo de cuentas y sesiones y el de salud. |
| 6–8 | Declara que `AppModule` importa los tres. `DatabaseModule` es global, así los repositorios de autenticación reciben el pool sin repetir el import. En el paso 4 se añadirá `OrdersModule`. |
| 9 | Exporta la clase que `main.ts` construye. |

## 1.8. `apps/api/src/modules/health/health.module.ts`

**Propósito.** Agrupar todo lo relacionado con la comprobación de salud: hoy solo el controlador.

```ts
   1: import { Module } from "@nestjs/common";
   2: import { HealthController } from "./health.controller.js";
   3: 
   4: @Module({
   5:   controllers: [HealthController],
   6: })
   7: export class HealthModule {}
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–2 | Importa el decorador y el controlador que este módulo expone. |
| 4–6 | Registra el controlador. Cuando exista una comprobación contra Oracle, aquí se añadirá también su servicio. |
| 7 | Exporta el módulo para que `AppModule` lo importe. |

## 1.9. `apps/api/src/modules/health/health.controller.ts`

**Propósito.** Responder a `GET /health` con un objeto fijo que confirma que la API está viva.

```ts
   1: import { Controller, Get } from "@nestjs/common";
   2: 
   3: @Controller("health")
   4: export class HealthController {
   5:   @Get()
   6:   check() {
   7:     return { status: "ok", service: "margret-api" };
   8:   }
   9: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | Importa los decoradores de ruta y método HTTP. |
| 3 | Fija el prefijo de la ruta: todo lo que declare esta clase cuelga de `/health`. |
| 5 | Declara que el método responde a `GET` sobre la ruta del controlador, es decir, `GET /health`. |
| 6–7 | Devuelve un objeto que Nest serializa como JSON: `{"status":"ok","service":"margret-api"}`. |
| 9 | Cierre de la clase. |

**Qué no comprueba todavía.** No consulta Oracle. Es una señal de vida del proceso, no de la base. Cuando la API se conecte a Oracle, el paso 4 puede añadir una verificación real sin cambiar esta ruta.

## 1.10. `compose.yaml`

**Propósito.** Levantar un Oracle local reproducible con un solo comando, sin instalar el servidor en el sistema operativo.

```yaml
   1: name: margret-ayala
   2: 
   3: services:
   4:   oracle:
   5:     image: gvenzl/oracle-free:23-slim-faststart
   6:     environment:
   7:       ORACLE_PASSWORD: ${ORACLE_PASSWORD:?Define ORACLE_PASSWORD en .env}
   8:       APP_USER: ${ORACLE_APP_USER:-margret}
   9:       APP_USER_PASSWORD: ${ORACLE_APP_PASSWORD:?Define ORACLE_APP_PASSWORD en .env}
  10:     ports:
  11:       - "1521:1521"
  12:     volumes:
  13:       - oracle-data:/opt/oracle/oradata
  14:     healthcheck:
  15:       test: ["CMD", "healthcheck.sh"]
  16:       interval: 10s
  17:       timeout: 5s
  18:       retries: 30
  19:       start_period: 30s
  20: 
  21: volumes:
  22:   oracle-data:
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 1 | Nombre del proyecto Compose. Agrupa contenedores, redes y volúmenes bajo un mismo prefijo. |
| 3–5 | Define el servicio `oracle` a partir de una imagen oficial mantenida por el proyecto `gvenzl`. La variante `slim-faststart` reduce tamaño y arranca más rápido que una instalación completa. |
| 6–9 | Variables de entorno. `ORACLE_PASSWORD` y `APP_USER_PASSWORD` usan `${VAR:?mensaje}`: si faltan, Compose se detiene con ese mensaje en vez de crear una base con contraseña vacía. `APP_USER` admite un valor por defecto `margret`. |
| 10–11 | Publica el puerto `1521` del contenedor en el `1521` de la máquina. Es el puerto estándar del listener de Oracle. |
| 12–13 | Monta el volumen `oracle-data` en la carpeta de datos. Sin esto, los datos desaparecerían al recrear el contenedor. |
| 14–19 | Comprobación de salud: ejecuta `healthcheck.sh` cada 10 segundos, con 5 de margen, hasta 30 intentos y 30 segundos de gracia inicial. Oracle tarda en arrancar; ese margen evita falsos negativos. |
| 21–22 | Declara el volumen con nombre, que es lo que permite reutilizarlo y borrarlo de forma controlada. |

**Cómo se relaciona con tu Oracle 21c.** Este archivo no es obligatorio si ya tienes una base Oracle accesible. Su función es dar una base local desechable a quien no la tenga. Si tu Oracle 21c ya ocupa el puerto `1521`, levantar este contenedor provocaría un conflicto de puerto: en ese caso se usa la base existente y se documenta su conexión.

## 1.11. `.env.example`

**Propósito.** Mostrar qué variables necesita el entorno local, con valores de relleno que nunca son secretos reales.

```bash
   1: # Secretos del entorno local. Copiar este archivo a .env y cambiar los valores.
   2: ORACLE_PASSWORD=change-me
   3: ORACLE_APP_USER=margret
   4: ORACLE_APP_PASSWORD=change-me-too
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | Instrucción: este archivo se copia a `.env`, que sí está ignorado por Git. |
| 2 | Contraseña del administrador de la base. El valor es un marcador, no una credencial. |
| 3 | Usuario de aplicación que se creará en la base. Coincide con `APP_USER` de Compose. |
| 4 | Contraseña de ese usuario. También es un marcador. |

**Regla del proyecto.** `--env-file` y variables de entorno reales viven en `.env`. El `.example` es documentación ejecutable; el `.env` es secreto.

## 1.12. `.gitignore`

**Propósito.** Impedir que los secretos locales lleguen al repositorio.

```bash
   1: # Secretos del entorno local.
   2: .env
   3: .env.local
   4: .env.*.local
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | Comentario que explica el bloque. |
| 2 | Ignora el `.env` de la raíz que usa Compose. |
| 3–4 | Ignora variantes locales de entorno, incluidas las de cada aplicación. |

**Por qué no basta con «no subirlo».** Un `git add .` incluye cualquier archivo no ignorado. La lista es la barrera; no depende de la memoria de quien hace el commit.

## 1.13. `apps/api/README.md`

**Propósito.** Dejar escrito cómo se levanta la API, qué responde, cómo se conecta a Oracle y cómo se gestionan cuentas y sesiones, sin exponer credenciales.

El README del paso 1 solo cubría arranque, salud y el Oracle de Compose. El paso 2 lo amplió y este documento no duplica sus más de cien líneas: la fuente vigente es el propio archivo. Sus secciones son:

| Sección | Qué documenta |
| --- | --- |
| Requisitos y puesta en marcha | Node, Oracle accesible, `npm ci`, `.env`, migraciones y arranque. |
| Variables de entorno | `PORT`, `WEB_ORIGIN`, credenciales de Oracle, cookie y vigencia de sesión. |
| Oracle 21c existente | Instalación nativa de Windows: `localhost:1521`, servicio `XEPDB1` y esquema `MARGRET`. No requiere VM ni Docker. |
| Oracle local con Docker | Alternativa reproducible cuando no hay base disponible. |
| Migraciones | `npm run migrate` y la tabla `schema_migrations`. |
| Alta de cuentas internas | `npm run create-staff`, contraseña mínima y revocación por `is_active`. |
| Sesiones | Contrato de `POST`, `GET` y `DELETE /auth/session`. |
| Pruebas y verificación manual | `npm test` y peticiones con `curl` y cookie. |

**Regla que no cambia.** El README no contiene secretos: los valores reales viven en `.env`, ignorado por Git.

# Verificación del paso

**1. Instalar y compilar la API.** Desde `apps/api`:

```bash
npm ci
npm run build
```

`npm ci` instala exactamente lo que fija `package-lock.json`. `npm run build` debe terminar sin errores de tipos ni decoradores.

**2. Arrancar y consultar la salud.**

```bash
npm start
curl http://localhost:3001/health
```

Respuesta esperada:

```json
{"status":"ok","service":"margret-api"}
```

**3. Comprobar la web.** Desde `apps/web`, `npm run dev` debe seguir sirviendo la portada en `http://localhost:3000`. Este paso no cambia nada de la web; el requisito es precisamente que siga funcionando.

**4. Comprobar CORS.** Con la web en `3000` y la API en `3001`, una petición desde la web al endpoint de salud debe ser aceptada. Si el origen no coincide, el navegador bloquea la respuesta: ese es el síntoma de un `WEB_ORIGIN` mal configurado.

**5. Oracle (opcional).** Si se usa la base de Compose, desde la raíz:

```bash
cp .env.example .env
docker compose up -d oracle
docker compose ps
```

El servicio debe llegar a `healthy`. Si ya existe un Oracle accesible, este bloque se omite y se documentan host, puerto y nombre de servicio en el entorno de la API cuando llegue el paso 4.

---

# Lo que este paso deja preparado

| Pieza | Para qué sirve después |
| --- | --- |
| `AppModule` con `imports` | Punto de registro de los módulos de autenticación y pedidos. |
| `main.ts` con CORS y cookies | Requisito del paso 2, donde la sesión viaja en una cookie HTTP-only. |
| `tsconfig` con decoradores y estricto | Base para entidades, servicios y controladores de los módulos siguientes. |
| `compose.yaml` y `.env.example` | Entorno local reproducible sin secretos en Git. |
| `GET /health` | Señal de vida que podrá ampliarse a una comprobación real contra Oracle. |

# Lo que este paso no resuelve

- No hay usuario ni sesión: cualquier petición a rutas futuras se rechazará hasta el paso 2.
- No hay conexión a Oracle, ni migraciones, ni tablas.
- No hay validación de datos de pedidos: el modelo empieza en el paso 4.
- No hay pruebas automatizadas; la verificación es manual y reproducible.

---

# Paso 2 — Cuentas y sesiones

**Objetivo del paso.** Que una cuenta interna activa pueda iniciar y cerrar sesión, y que una sesión ausente, vencida o revocada no conceda acceso. La base guarda cuentas y sesiones; el navegador solo recibe una cookie HTTP-only.

**Qué incluye este paso.** La migración `001_staff_accounts_and_sessions.sql`, el módulo `auth` completo, el pool de Oracle con conexión perezosa, el alta de cuentas por consola, las pruebas unitarias y la documentación de variables, migraciones y endpoints.

**Qué no incluye.** No hay pantalla de acceso todavía (paso 3), ni rutas de pedidos protegidas (paso 4), ni recuperación de contraseña, ni administración de cuentas desde la web.

**La idea de arquitectura.** El módulo se divide en cuatro capas y las dependencias apuntan hacia el centro:

```text
http/          controlador, cookie y guarda (Nest + Express)
application/   casos de uso: qué hace el sistema
domain/        reglas y puertos: qué necesita el sistema
infrastructure/ adaptadores: cómo se cumple (scrypt, SHA-256, Oracle)
```

`domain` no importa Nest ni Oracle. `application` solo conoce interfaces abstractas. `infrastructure` implementa esas interfaces. Nest las conecta en `auth.module.ts`. Así los casos de uso se prueban sin base de datos.

---

## 2.1. `apps/api/migrations/001_staff_accounts_and_sessions.sql`

**Propósito.** Crear las dos tablas del paso: una cuenta interna por persona y una sesión por inicio de sesión.

```sql
   1: -- Cuentas internas y sesiones del panel operativo.
   2: 
   3: CREATE TABLE staff_accounts (
   4:   id VARCHAR2(36) NOT NULL,
   5:   email VARCHAR2(320) NOT NULL,
   6:   password_hash VARCHAR2(512) NOT NULL,
   7:   is_active NUMBER(1) DEFAULT 1 NOT NULL,
   8:   created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
   9:   CONSTRAINT staff_accounts_pk PRIMARY KEY (id),
  10:   CONSTRAINT staff_accounts_is_active_ck CHECK (is_active IN (0, 1))
  11: );
  12: 
  13: -- El correo es único sin distinguir mayúsculas.
  14: CREATE UNIQUE INDEX staff_accounts_email_uix ON staff_accounts (LOWER(email));
  15: 
  16: CREATE TABLE staff_sessions (
  17:   token_hash CHAR(64) NOT NULL,
  18:   staff_account_id VARCHAR2(36) NOT NULL,
  19:   expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  20:   created_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  21:   CONSTRAINT staff_sessions_pk PRIMARY KEY (token_hash),
  22:   CONSTRAINT staff_sessions_account_fk FOREIGN KEY (staff_account_id)
  23:     REFERENCES staff_accounts (id) ON DELETE CASCADE
  24: );
  25: 
  26: CREATE INDEX staff_sessions_account_ix ON staff_sessions (staff_account_id);
  27: CREATE INDEX staff_sessions_expires_ix ON staff_sessions (expires_at);
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 3–11 | `staff_accounts`: identificador UUID de 36 caracteres, correo, hash de contraseña, bandera activa y fecha de alta. El `CHECK` impide valores distintos de 0 y 1. |
| 14 | Índice único sobre `LOWER(email)`: `Operaciones@...` y `operaciones@...` son la misma cuenta sin importar cómo se escriba al crear. |
| 16–24 | `staff_sessions`: la clave primaria es el **hash** del token, nunca el token. La clave foránea borra las sesiones si se elimina la cuenta. |
| 26–27 | Índices para revocar por cuenta y para limpiar sesiones vencidas sin recorrer la tabla completa. |

**Por qué `CHAR(64)`.** SHA-256 en hexadecimal mide exactamente 64 caracteres. La longitud fija deja claro que no es un texto libre.

---

## 2.2. `apps/api/src/configuration/environment.ts`

**Propósito.** Cargar el `.env` local y leer la configuración de Oracle en un único lugar, fallando con un mensaje claro si faltan credenciales.

```ts
   1: export interface DatabaseSettings {
   2:   user: string;
   3:   password: string;
   4:   connectString: string;
   5: }
   6: 
   7: export function loadEnvironment(): void {
   8:   try {
   9:     process.loadEnvFile();
  10:   } catch {
  11:     // Sin .env local: se usan las variables del entorno.
  12:   }
  13: }
  14: 
  15: export function readDatabaseSettings(): DatabaseSettings {
  16:   const user = process.env.ORACLE_APP_USER;
  17:   const password = process.env.ORACLE_APP_PASSWORD;
  18: 
  19:   if (!user || !password) {
  20:     throw new Error(
  21:       "Faltan ORACLE_APP_USER y ORACLE_APP_PASSWORD. Copia apps/api/.env.example a apps/api/.env.",
  22:     );
  23:   }
  24: 
  25:   return {
  26:     user,
  27:     password,
  28:     connectString: process.env.ORACLE_CONNECT_STRING ?? "localhost:1521/FREEPDB1",
  29:   };
  30: }
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 1–5 | Forma de la configuración: usuario, contraseña y cadena de conexión. |
| 7–13 | Carga `.env` con la API nativa de Node. Si no existe, no es un error: las variables pueden venir del sistema o del contenedor. |
| 15–23 | Lee las credenciales y valida antes de intentar conectar. El mensaje le dice a quien despliega exactamente qué copiar. |
| 25–29 | Devuelve la configuración. La versión vigente usa `localhost:1521/XEPDB1` si no se indica `ORACLE_CONNECT_STRING`; el fragmento muestra el valor del paso 2. |

**Por qué no hay un módulo de configuración de Nest.** El proyecto evita dependencias extra: dos funciones puras resuelven el caso y también las usan los scripts de consola, que corren fuera de Nest.

---

## 2.3. Base de datos: módulo global y pool perezoso

### `apps/api/src/infrastructure/database/database.module.ts`

**Propósito.** Registrar `OracleDatabase` una sola vez y compartirlo con todos los módulos sin repetir imports.

```ts
   1: import { Global, Module } from "@nestjs/common";
   2: import { OracleDatabase } from "./oracle-database.js";
   3: 
   4: @Global()
   5: @Module({
   6:   providers: [OracleDatabase],
   7:   exports: [OracleDatabase],
   8: })
   9: export class DatabaseModule {}
```

| Líneas | Qué hace |
| --- | --- |
| 4 | `@Global()` hace que el módulo esté disponible en toda la aplicación. |
| 5–8 | Declara y exporta el proveedor. Los repositorios lo reciben por constructor sin importar este archivo. |

### `apps/api/src/infrastructure/database/oracle-database.ts`

**Propósito.** Encapsular `node-oracledb`: abrir un pool una sola vez, prestar una conexión por operación y cerrarla siempre.

```ts
   1: import { Injectable, OnApplicationShutdown } from "@nestjs/common";
   2: import oracledb, { type BindParameters, type Connection, type Pool } from "oracledb";
   3: import { readDatabaseSettings } from "../../configuration/environment.js";
   4: 
   5: @Injectable()
   6: export class OracleDatabase implements OnApplicationShutdown {
   7:   private pool?: Promise<Pool>;
   8: 
   9:   async query<Row>(sql: string, binds: BindParameters = {}): Promise<Row[]> {
  10:     const connection = await this.connection();
  11:     try {
  12:       const result = await connection.execute<Row>(sql, binds, {
  13:         outFormat: oracledb.OUT_FORMAT_OBJECT,
  14:       });
  15:       return result.rows ?? [];
  16:     } finally {
  17:       await connection.close();
  18:     }
  19:   }
  20: 
  21:   async execute(sql: string, binds: BindParameters = {}): Promise<number> {
  22:     const connection = await this.connection();
  23:     try {
  24:       const result = await connection.execute(sql, binds, { autoCommit: true });
  25:       return result.rowsAffected ?? 0;
  26:     } finally {
  27:       await connection.close();
  28:     }
  29:   }
  30: 
  31:   async onApplicationShutdown(): Promise<void> {
  32:     if (!this.pool) {
  33:       return;
  34:     }
  35: 
  36:     const pool = await this.pool.catch(() => undefined);
  37:     this.pool = undefined;
  38: 
  39:     if (pool) {
  40:       await pool.close(10);
  41:     }
  42:   }
  43: 
  44:   private connection(): Promise<Connection> {
  45:     this.pool ??= this.createPool();
  46:     return this.pool.then((pool) => pool.getConnection());
  47:   }
  48: 
  49:   private async createPool(): Promise<Pool> {
  50:     const settings = readDatabaseSettings();
  51:     return oracledb.createPool({
  52:       user: settings.user,
  53:       password: settings.password,
  54:       connectString: settings.connectString,
  55:       poolMin: 0,
  56:       poolMax: 5,
  57:     });
  58:   }
  59: }
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 6–7 | El pool se guarda como promesa para que dos peticiones simultáneas no creen dos pools. |
| 9–19 | `query`: pide conexión, ejecuta con filas como objetos (`OUT_FORMAT_OBJECT`) y cierra en `finally` incluso si hay error. |
| 21–29 | `execute`: igual, pero confirma automáticamente y devuelve cuántas filas cambiaron. |
| 31–42 | Al apagar la aplicación cierra el pool con 10 segundos de margen. Si el pool nunca se creó, no hace nada. |
| 44–47 | Creación perezosa: la primera petición a la base crea el pool. Por eso `/health` funciona aunque Oracle esté apagado. |
| 49–57 | Configuración del pool: mínimo 0 conexiones y máximo 5, suficiente para el panel interno. |

**Qué significa perezoso aquí.** La API arranca sin tocar Oracle. Si la base está caída, la API sigue viva y solo fallan las rutas que la consultan. Eso permite diagnosticar por separado «la API no arranca» de «la base no responde».

---

## 2.4. Dominio: reglas y puertos

### `staff-account.ts`

**Propósito.** Definir qué es una cuenta interna y cómo se busca, sin decir dónde vive.

```ts
   1: export interface StaffAccount {
   2:   id: string;
   3:   email: string;
   4:   passwordHash: string;
   5:   isActive: boolean;
   6: }
   7: 
   8: export abstract class StaffAccountRepository {
   9:   abstract findByEmail(email: string): Promise<StaffAccount | null>;
  10: }
  11: 
  12: export function normalizeEmail(email: string): string {
  13:   return email.trim().toLowerCase();
  14: }
```

| Líneas | Qué hace |
| --- | --- |
| 1–6 | Datos mínimos de la cuenta. El hash es un texto opaco; el dominio no sabe qué algoritmo lo produjo. |
| 8–10 | Puerto del repositorio. Es una clase abstracta para que Nest pueda usarla como token de inyección. |
| 12–14 | Normaliza el correo una sola vez: recorta espacios y pasa a minúsculas. |

### `staff-session.ts`

**Propósito.** Modelar la sesión: lo que se guarda al crearla y lo que se consulta al verificar.

```ts
   1: export interface NewStaffSession {
   2:   tokenHash: string;
   3:   accountId: string;
   4:   expiresAt: Date;
   5: }
   6: 
   7: export interface ActiveStaffSession {
   8:   accountId: string;
   9:   email: string;
  10: }
  11: 
  12: export abstract class StaffSessionRepository {
  13:   abstract create(session: NewStaffSession): Promise<void>;
  14: 
  15:   abstract findActive(tokenHash: string, now: Date): Promise<ActiveStaffSession | null>;
  16: 
  17:   abstract revoke(tokenHash: string): Promise<void>;
  18: 
  19:   abstract deleteExpired(now: Date): Promise<void>;
  20: }
```

| Líneas | Qué hace |
| --- | --- |
| 1–5 | Datos para insertar: hash, cuenta y vencimiento. Nunca el token en claro. |
| 7–10 | Resultado de una verificación válida: la cuenta dueña y su correo. |
| 12–20 | Cuatro operaciones: crear, buscar vigente, revocar una y limpiar vencidas. `now` se pasa desde fuera para poder probar el vencimiento. |

### `password-hasher.ts`, `session-token-service.ts`, `clock.ts`

**Propósito.** Los tres puertos que permiten probar sin criptografía real ni reloj real.

```ts
   1: export abstract class PasswordHasher {
   2:   abstract hash(password: string): Promise<string>;
   3: 
   4:   abstract verify(password: string, storedHash: string): Promise<boolean>;
   5: }
```

```ts
   1: export abstract class SessionTokenService {
   2:   abstract generate(): string;
   3: 
   4:   abstract hash(token: string): string;
   5: }
```

```ts
   1: export abstract class Clock {
   2:   abstract now(): Date;
   3: }
```

| Archivo | Qué aporta |
| --- | --- |
| `PasswordHasher` | Separar «cómo se guarda una contraseña» de «cómo se valida». Permite cambiar scrypt por argon2 sin tocar casos de uso. |
| `SessionTokenService` | Generar un token aleatorio y calcular su hash. El caso de uso nunca decide el algoritmo. |
| `Clock` | Obtener la hora. En pruebas se sustituye por un reloj fijo para simular el paso del tiempo. |

### `authentication.errors.ts`

**Propósito.** Un error de dominio claro para credenciales inválidas, sin códigos HTTP.

```ts
   1: export class InvalidCredentialsError extends Error {
   2:   constructor() {
   3:     super("Credenciales inválidas");
   4:     this.name = "InvalidCredentialsError";
   5:   }
   6: }
```

| Líneas | Qué hace |
| --- | --- |
| 1 | Extiende `Error` para poder usar `instanceof` en el controlador. |
| 2–5 | Mensaje genérico: no distingue entre correo inexistente y contraseña incorrecta. |

---

## 2.5. Casos de uso

### `session-settings.ts`

**Propósito.** Agrupar los valores de sesión que antes se leerían dispersos por el código.

```ts
   1: export class SessionSettings {
   2:   constructor(
   3:     readonly cookieName: string,
   4:     readonly ttlMs: number,
   5:     readonly secureCookies: boolean,
   6:   ) {}
   7: }
```

| Líneas | Qué hace |
| --- | --- |
| 1–7 | Objeto inmutable con nombre de cookie, duración en milisegundos y si la cookie exige HTTPS. |

### `login.use-case.ts`

**Propósito.** Validar credenciales, crear el token, guardar solo su hash y devolver el token en claro únicamente al controlador para ponerlo en la cookie.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { InvalidCredentialsError } from "../domain/authentication.errors.js";
   3: import { Clock } from "../domain/clock.js";
   4: import { PasswordHasher } from "../domain/password-hasher.js";
   5: import { SessionTokenService } from "../domain/session-token-service.js";
   6: import { normalizeEmail, StaffAccountRepository } from "../domain/staff-account.js";
   7: import { StaffSessionRepository } from "../domain/staff-session.js";
   8: import { SessionSettings } from "./session-settings.js";
   9: 
  10: export interface LoginCommand {
  11:   email: string;
  12:   password: string;
  13: }
  14: 
  15: export interface AuthenticatedStaff {
  16:   id: string;
  17:   email: string;
  18: }
  19: 
  20: export interface LoginResult {
  21:   token: string;
  22:   expiresAt: Date;
  23:   account: AuthenticatedStaff;
  24: }
  25: 
  26: @Injectable()
  27: export class LoginUseCase {
  28:   constructor(
  29:     private readonly accounts: StaffAccountRepository,
  30:     private readonly sessions: StaffSessionRepository,
  31:     private readonly passwordHasher: PasswordHasher,
  32:     private readonly sessionTokens: SessionTokenService,
  33:     private readonly clock: Clock,
  34:     private readonly settings: SessionSettings,
  35:   ) {}
  36: 
  37:   async execute(command: LoginCommand): Promise<LoginResult> {
  38:     const account = await this.accounts.findByEmail(normalizeEmail(command.email));
  39: 
  40:     if (!account?.isActive) {
  41:       throw new InvalidCredentialsError();
  42:     }
  43: 
  44:     const passwordMatches = await this.passwordHasher.verify(
  45:       command.password,
  46:       account.passwordHash,
  47:     );
  48: 
  49:     if (!passwordMatches) {
  50:       throw new InvalidCredentialsError();
  51:     }
  52: 
  53:     const now = this.clock.now();
  54:     const token = this.sessionTokens.generate();
  55:     const expiresAt = new Date(now.getTime() + this.settings.ttlMs);
  56: 
  57:     await this.sessions.deleteExpired(now);
  58:     await this.sessions.create({
  59:       tokenHash: this.sessionTokens.hash(token),
  60:       accountId: account.id,
  61:       expiresAt,
  62:     });
  63: 
  64:     return {
  65:       token,
  66:       expiresAt,
  67:       account: { id: account.id, email: account.email },
  68:     };
  69:   }
  70: }
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 10–24 | Contratos de entrada y salida. `LoginResult` incluye el token porque el controlador debe ponerlo en la cookie; no se guarda en claro en la base. |
| 28–35 | Seis dependencias, todas puertos: repositorios, hash, tokens, reloj y configuración. |
| 38–42 | Busca la cuenta con el correo normalizado y rechaza si no existe o está inactiva. |
| 44–51 | Compara la contraseña contra el hash. La comparación real ocurre en infraestructura. |
| 53–55 | Calcula vencimiento a partir del reloj inyectado, no de `Date.now()` directo. |
| 57–62 | Limpia sesiones vencidas y guarda el hash del token nuevo. |
| 64–68 | Devuelve el token en claro solo en memoria; la base ya tiene el hash. |

**Detalle de tipado que importa.** Los puertos se importan como valores (`import { Clock }`), no como `type`. Nest genera metadatos con el tipo del parámetro y necesita la clase en tiempo de ejecución para saber qué inyectar. Si se importaran solo como tipo, la inyección fallaría con «Nest can't resolve dependencies».

### `logout.use-case.ts`

**Propósito.** Revocar la sesión del lado servidor. No basta con borrar la cookie.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { SessionTokenService } from "../domain/session-token-service.js";
   3: import { StaffSessionRepository } from "../domain/staff-session.js";
   4: 
   5: @Injectable()
   6: export class LogoutUseCase {
   7:   constructor(
   8:     private readonly sessions: StaffSessionRepository,
   9:     private readonly sessionTokens: SessionTokenService,
  10:   ) {}
  11: 
  12:   async execute(token: string | null): Promise<void> {
  13:     if (!token) {
  14:       return;
  15:     }
  16: 
  17:     await this.sessions.revoke(this.sessionTokens.hash(token));
  18:   }
  19: }
```

| Líneas | Qué hace |
| --- | --- |
| 12–15 | Cerrar sesión sin cookie es válido: la operación es idempotente. |
| 17 | Busca por hash y elimina la fila. A partir de ese momento el token ya no sirve aunque alguien lo tenga. |

### `verify-session.use-case.ts`

**Propósito.** Traducir una cookie a una cuenta, o a `null` si la sesión no sirve.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { Clock } from "../domain/clock.js";
   3: import { SessionTokenService } from "../domain/session-token-service.js";
   4: import { StaffSessionRepository } from "../domain/staff-session.js";
   5: import { type AuthenticatedStaff } from "./login.use-case.js";
   6: 
   7: @Injectable()
   8: export class VerifySessionUseCase {
   9:   constructor(
  10:     private readonly sessions: StaffSessionRepository,
  11:     private readonly sessionTokens: SessionTokenService,
  12:     private readonly clock: Clock,
  13:   ) {}
  14: 
  15:   async execute(token: string | null): Promise<AuthenticatedStaff | null> {
  16:     if (!token) {
  17:       return null;
  18:     }
  19: 
  20:     const session = await this.sessions.findActive(
  21:       this.sessionTokens.hash(token),
  22:       this.clock.now(),
  23:     );
  24: 
  25:     return session ? { id: session.accountId, email: session.email } : null;
  26:   }
  27: }
```

| Líneas | Qué hace |
| --- | --- |
| 15–18 | Sin token no hay sesión. No consulta la base. |
| 20–23 | Pasa hash y hora actual al repositorio; la vigencia y el estado de la cuenta se filtran en la consulta. |
| 25 | Devuelve la cuenta o `null`, sin lanzar errores: el guarda decide qué hacer. |

---

## 2.6. Adaptadores criptográficos y de reloj

### `scrypt-password-hasher.ts`

**Propósito.** Guardar contraseñas con sal aleatoria y scrypt, y compararlas en tiempo constante.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";
   3: import { PasswordHasher } from "../domain/password-hasher.js";
   4: 
   5: const HASH_PREFIX = "scrypt";
   6: const HASH_PARTS = 6;
   7: const KEY_LENGTH = 64;
   8: const SALT_LENGTH = 16;
   9: const COST = 16_384;
  10: const BLOCK_SIZE = 8;
  11: const PARALLELIZATION = 1;
  12: 
  13: @Injectable()
  14: export class ScryptPasswordHasher extends PasswordHasher {
  15:   async hash(password: string): Promise<string> {
  16:     const salt = randomBytes(SALT_LENGTH);
  17:     const derived = await deriveKey(password, salt, KEY_LENGTH, {
  18:       N: COST,
  19:       r: BLOCK_SIZE,
  20:       p: PARALLELIZATION,
  21:     });
  22: 
  23:     return [
  24:       HASH_PREFIX,
  25:       COST,
  26:       BLOCK_SIZE,
  27:       PARALLELIZATION,
  28:       salt.toString("base64"),
  29:       derived.toString("base64"),
  30:     ].join("$");
  31:   }
  32: 
  33:   async verify(password: string, storedHash: string): Promise<boolean> {
  34:     const parts = storedHash.split("$");
  35:     if (parts.length !== HASH_PARTS || parts[0] !== HASH_PREFIX) {
  36:       return false;
  37:     }
  38: 
  39:     try {
  40:       const [, cost, blockSize, parallelization, salt, digest] = parts;
  41:       const expected = Buffer.from(digest, "base64");
  42:       if (expected.length === 0) {
  43:         return false;
  44:       }
  45: 
  46:       const derived = await deriveKey(password, Buffer.from(salt, "base64"), expected.length, {
  47:         N: Number(cost),
  48:         r: Number(blockSize),
  49:         p: Number(parallelization),
  50:       });
  51: 
  52:       return timingSafeEqual(expected, derived);
  53:     } catch {
  54:       return false;
  55:     }
  56:   }
  57: }
  58: 
  59: function deriveKey(
  60:   password: string,
  61:   salt: Buffer,
  62:   keyLength: number,
  63:   options: ScryptOptions,
  64: ): Promise<Buffer> {
  65:   return new Promise((resolve, reject) => {
  66:     scrypt(password, salt, keyLength, options, (error, derivedKey) =>
  67:       error ? reject(error) : resolve(derivedKey),
  68:     );
  69:   });
  70: }
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 5–11 | Parámetros en un solo lugar. `COST` 16384 es el costo de CPU/memoria de scrypt; la sal mide 16 bytes. |
| 15–31 | Genera sal nueva por contraseña y devuelve `scrypt$costo$bloque$paralelo$sal$hash`, todo en un texto. Guardar los parámetros permite verificar hashes viejos si algún día se suben. |
| 33–38 | Rechaza formatos que no son de este algoritmo antes de gastar CPU. |
| 40–52 | Recalcula con la sal y los parámetros guardados y compara con `timingSafeEqual`, que no filtra información por tiempo. |
| 53–55 | Un hash corrupto no rompe el login: simplemente no coincide. |
| 59–70 | Envuelve la versión de callback de `scrypt` en una promesa para poder usar `await`. |

### `crypto-session-token-service.ts`

**Propósito.** Generar tokens impredecibles y hashearlos para almacenarlos.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { createHash, randomBytes } from "node:crypto";
   3: import { SessionTokenService } from "../domain/session-token-service.js";
   4: 
   5: const TOKEN_BYTES = 32;
   6: 
   7: @Injectable()
   8: export class CryptoSessionTokenService extends SessionTokenService {
   9:   generate(): string {
  10:     return randomBytes(TOKEN_BYTES).toString("base64url");
  11:   }
  12: 
  13:   hash(token: string): string {
  14:     return createHash("sha256").update(token).digest("hex");
  15:   }
  16: }
```

| Líneas | Qué hace |
| --- | --- |
| 9–11 | 32 bytes aleatorios en base64url: suficiente para que adivinar un token sea inviable. |
| 13–15 | SHA-256 en hexadecimal, el valor que se guarda y se busca en la tabla. |

**Por qué no se guarda el token.** Si alguien lee la tabla `staff_sessions`, encuentra hashes, no credenciales utilizables. Es la misma idea que con las contraseñas.

### `system-clock.ts`

**Propósito.** Implementación real del reloj; en pruebas se cambia por uno fijo.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { Clock } from "../domain/clock.js";
   3: 
   4: @Injectable()
   5: export class SystemClock extends Clock {
   6:   now(): Date {
   7:     return new Date();
   8:   }
   9: }
```

| Líneas | Qué hace |
| --- | --- |
| 5–8 | Devuelve la hora del sistema. Es la única pieza que lee el tiempo real. |

---

## 2.7. Repositorios de Oracle

### `oracle-staff-account.repository.ts`

**Propósito.** Traducir entre la tabla `staff_accounts` y el objeto de dominio.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
   3: import { type StaffAccount, StaffAccountRepository } from "../domain/staff-account.js";
   4: 
   5: interface StaffAccountRow {
   6:   id: string;
   7:   email: string;
   8:   passwordHash: string;
   9:   isActive: number;
  10: }
  11: 
  12: @Injectable()
  13: export class OracleStaffAccountRepository extends StaffAccountRepository {
  14:   constructor(private readonly database: OracleDatabase) {
  15:     super();
  16:   }
  17: 
  18:   async findByEmail(email: string): Promise<StaffAccount | null> {
  19:     const rows = await this.database.query<StaffAccountRow>(
  20:       `SELECT id AS "id",
  21:               email AS "email",
  22:               password_hash AS "passwordHash",
  23:               is_active AS "isActive"
  24:          FROM staff_accounts
  25:         WHERE LOWER(email) = :email`,
  26:       { email },
  27:     );
  28: 
  29:     const row = rows[0];
  30:     if (!row) {
  31:       return null;
  32:     }
  33: 
  34:     return {
  35:       id: row.id,
  36:       email: row.email,
  37:       passwordHash: row.passwordHash,
  38:       isActive: row.isActive === 1,
  39:     };
  40:   }
  41: }
```

| Líneas | Qué hace |
| --- | --- |
| 5–10 | Forma de la fila tal como llega de Oracle; `is_active` es número, no booleano. |
| 19–27 | SQL explícito con alias entre comillas para conservar mayúsculas y minúsculas en las claves. La comparación usa `LOWER(email)`. |
| 29–32 | Sin fila, devuelve `null`; el caso de uso decide el mensaje. |
| 34–39 | Convierte `1` en `true` y traduce nombres de columna a propiedades del dominio. |

### `oracle-staff-session.repository.ts`

**Propósito.** Crear, verificar, revocar y limpiar sesiones en Oracle.

```ts
   1: import { Injectable } from "@nestjs/common";
   2: import { OracleDatabase } from "../../../infrastructure/database/oracle-database.js";
   3: import {
   4:   type ActiveStaffSession,
   5:   type NewStaffSession,
   6:   StaffSessionRepository,
   7: } from "../domain/staff-session.js";
   8: 
   9: interface ActiveSessionRow {
  10:   accountId: string;
  11:   email: string;
  12: }
  13: 
  14: @Injectable()
  15: export class OracleStaffSessionRepository extends StaffSessionRepository {
  16:   constructor(private readonly database: OracleDatabase) {
  17:     super();
  18:   }
  19: 
  20:   async create(session: NewStaffSession): Promise<void> {
  21:     await this.database.execute(
  22:       `INSERT INTO staff_sessions (token_hash, staff_account_id, expires_at)
  23:        VALUES (:tokenHash, :accountId, :expiresAt)`,
  24:       {
  25:         tokenHash: session.tokenHash,
  26:         accountId: session.accountId,
  27:         expiresAt: session.expiresAt,
  28:       },
  29:     );
  30:   }
  31: 
  32:   async findActive(tokenHash: string, now: Date): Promise<ActiveStaffSession | null> {
  33:     const rows = await this.database.query<ActiveSessionRow>(
  34:       `SELECT account.id AS "accountId",
  35:               account.email AS "email"
  36:          FROM staff_sessions staff_session
  37:          JOIN staff_accounts account ON account.id = staff_session.staff_account_id
  38:         WHERE staff_session.token_hash = :tokenHash
  39:           AND staff_session.expires_at > :now
  40:           AND account.is_active = 1`,
  41:       { tokenHash, now },
  42:     );
  43: 
  44:     return rows[0] ?? null;
  45:   }
  46: 
  47:   async revoke(tokenHash: string): Promise<void> {
  48:     await this.database.execute(
  49:       `DELETE FROM staff_sessions WHERE token_hash = :tokenHash`,
  50:       { tokenHash },
  51:     );
  52:   }
  53: 
  54:   async deleteExpired(now: Date): Promise<void> {
  55:     await this.database.execute(
  56:       `DELETE FROM staff_sessions WHERE expires_at <= :now`,
  57:       { now },
  58:     );
  59:   }
  60: }
```

| Líneas | Qué hace |
| --- | --- |
| 20–30 | Inserta solo el hash y la cuenta; la base no conoce el token en claro. |
| 32–45 | Una sola consulta valida tres cosas: el hash existe, no está vencido y la cuenta sigue activa. |
| 47–52 | Revoca una sesión concreta; es lo que hace `DELETE /auth/session`. |
| 54–59 | Limpia sesiones vencidas. Se llama al iniciar sesión para que la tabla no crezca sin control. |

**Por qué el filtro de cuenta activa está aquí.** Desactivar una cuenta debe cortar el acceso de inmediato. Si la comprobación viviera en el caso de uso, cualquier consulta nueva tendría que recordarla. Al estar en el repositorio, toda verificación la hereda.

---

## 2.8. Capa HTTP

### `session-cookie.ts`

**Propósito.** Leer, escribir y borrar la cookie de sesión con las mismas opciones en todos lados.

```ts
   1: import type { CookieOptions, Request, Response } from "express";
   2: import type { SessionSettings } from "../application/session-settings.js";
   3: 
   4: export function readSessionToken(request: Request, cookieName: string): string | null {
   5:   const header = request.headers.cookie;
   6:   if (!header) {
   7:     return null;
   8:   }
   9: 
  10:   for (const part of header.split(";")) {
  11:     const separator = part.indexOf("=");
  12:     if (separator === -1) {
  13:       continue;
  14:     }
  15: 
  16:     const name = part.slice(0, separator).trim();
  17:     if (name === cookieName) {
  18:       return decodeURIComponent(part.slice(separator + 1).trim());
  19:     }
  20:   }
  21: 
  22:   return null;
  23: }
  24: 
  25: export function setSessionCookie(
  26:   response: Response,
  27:   settings: SessionSettings,
  28:   token: string,
  29:   expiresAt: Date,
  30: ): void {
  31:   response.cookie(settings.cookieName, token, cookieOptions(settings, expiresAt));
  32: }
  33: 
  34: export function clearSessionCookie(response: Response, settings: SessionSettings): void {
  35:   response.clearCookie(settings.cookieName, cookieOptions(settings));
  36: }
  37: 
  38: function cookieOptions(settings: SessionSettings, expires?: Date): CookieOptions {
  39:   return {
  40:     httpOnly: true,
  41:     sameSite: "lax",
  42:     secure: settings.secureCookies,
  43:     path: "/",
  44:     ...(expires ? { expires } : {}),
  45:   };
  46: }
```

| Líneas | Qué hace |
| --- | --- |
| 4–23 | Parsea el encabezado `Cookie` a mano, sin dependencia extra, y devuelve el valor de la cookie buscada. |
| 25–32 | Escribe la cookie con vencimiento. El token va en `HttpOnly`. |
| 34–36 | Borra la cookie con las mismas opciones; si cambian, el navegador puede no eliminarla. |
| 38–46 | Opciones comunes: no accesible desde JavaScript, `SameSite=Lax` contra CSRF básico, `Secure` en producción y válida en todo el sitio. |

### `authenticated-request.ts` y `current-staff.decorator.ts`

**Propósito.** Tipar la petición después de que el guarda añade la cuenta y exponerla en los controladores.

```ts
   1: import type { Request } from "express";
   2: import type { AuthenticatedStaff } from "../application/login.use-case.js";
   3: 
   4: export interface AuthenticatedRequest extends Request {
   5:   staffAccount?: AuthenticatedStaff;
   6: }
```

```ts
   1: import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
   2: import type { AuthenticatedRequest } from "./authenticated-request.js";
   3: 
   4: export const CurrentStaff = createParamDecorator(
   5:   (_data: unknown, context: ExecutionContext) =>
   6:     context.switchToHttp().getRequest<AuthenticatedRequest>().staffAccount,
   7: );
```

| Archivo | Qué hace |
| --- | --- |
| `AuthenticatedRequest` | Extiende la petición de Express con un campo opcional. El signo `?` refleja que antes del guarda todavía no existe. |
| `CurrentStaff` | Decorador de parámetro: en lugar de leer `request` en cada controlador, se pide `@CurrentStaff() account`. Se usará en pedidos. |

### `session-auth.guard.ts`

**Propósito.** Bloquear rutas sin sesión válida y adjuntar la cuenta a la petición.

```ts
   1: import {
   2:   type CanActivate,
   3:   type ExecutionContext,
   4:   Injectable,
   5:   UnauthorizedException,
   6: } from "@nestjs/common";
   7: import { VerifySessionUseCase } from "../application/verify-session.use-case.js";
   8: import { SessionSettings } from "../application/session-settings.js";
   9: import type { AuthenticatedRequest } from "./authenticated-request.js";
  10: import { readSessionToken } from "./session-cookie.js";
  11: 
  12: @Injectable()
  13: export class SessionAuthGuard implements CanActivate {
  14:   constructor(
  15:     private readonly verifySession: VerifySessionUseCase,
  16:     private readonly settings: SessionSettings,
  17:   ) {}
  18: 
  19:   async canActivate(context: ExecutionContext): Promise<boolean> {
  20:     const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  21:     const account = await this.verifySession.execute(
  22:       readSessionToken(request, this.settings.cookieName),
  23:     );
  24: 
  25:     if (!account) {
  26:       throw new UnauthorizedException("Sesión no válida");
  27:     }
  28: 
  29:     request.staffAccount = account;
  30:     return true;
  31:   }
  32: }
```

| Líneas | Qué hace |
| --- | --- |
| 13–17 | Recibe el caso de uso de verificación y la configuración de cookie. |
| 19–24 | Lee la cookie y verifica la sesión en cada petición. |
| 25–27 | Sin sesión válida responde `401`; el mensaje no distingue vencida, revocada o inexistente. |
| 29–30 | Guarda la cuenta en la petición para que el controlador la use y permite continuar. |

**Cómo se usará.** En el paso 4: `@UseGuards(SessionAuthGuard)` sobre el controlador de pedidos. El guarda ya está exportado por `AuthModule`.

### `auth.controller.ts`

**Propósito.** Exponer inicio, consulta y cierre de sesión. Es la única pieza que conoce HTTP: códigos, cookie y cuerpos.

```ts
   1: import {
   2:   BadRequestException,
   3:   Body,
   4:   Controller,
   5:   Delete,
   6:   Get,
   7:   HttpCode,
   8:   HttpStatus,
   9:   Post,
  10:   Req,
  11:   Res,
  12:   UnauthorizedException,
  13: } from "@nestjs/common";
  14: import type { Request, Response } from "express";
  15: import {
  16:   type AuthenticatedStaff,
  17:   type LoginCommand,
  18:   LoginUseCase,
  19: } from "../application/login.use-case.js";
  20: import { LogoutUseCase } from "../application/logout.use-case.js";
  21: import { SessionSettings } from "../application/session-settings.js";
  22: import { VerifySessionUseCase } from "../application/verify-session.use-case.js";
  23: import { InvalidCredentialsError } from "../domain/authentication.errors.js";
  24: import { clearSessionCookie, readSessionToken, setSessionCookie } from "./session-cookie.js";
  25: 
  26: interface SessionResponse {
  27:   account: AuthenticatedStaff;
  28:   expiresAt: string;
  29: }
  30: 
  31: @Controller("auth/session")
  32: export class AuthController {
  33:   constructor(
  34:     private readonly loginUseCase: LoginUseCase,
  35:     private readonly logoutUseCase: LogoutUseCase,
  36:     private readonly verifySessionUseCase: VerifySessionUseCase,
  37:     private readonly settings: SessionSettings,
  38:   ) {}
  39: 
  40:   @Post()
  41:   @HttpCode(HttpStatus.OK)
  42:   async login(
  43:     @Body() body: unknown,
  44:     @Res({ passthrough: true }) response: Response,
  45:   ): Promise<SessionResponse> {
  46:     const command = parseLoginCommand(body);
  47: 
  48:     try {
  49:       const result = await this.loginUseCase.execute(command);
  50:       setSessionCookie(response, this.settings, result.token, result.expiresAt);
  51:       response.setHeader("Cache-Control", "no-store");
  52: 
  53:       return {
  54:         account: result.account,
  55:         expiresAt: result.expiresAt.toISOString(),
  56:       };
  57:     } catch (error) {
  58:       if (error instanceof InvalidCredentialsError) {
  59:         throw new UnauthorizedException("Credenciales inválidas");
  60:       }
  61:       throw error;
  62:     }
  63:   }
  64: 
  65:   @Get()
  66:   async current(
  67:     @Req() request: Request,
  68:     @Res({ passthrough: true }) response: Response,
  69:   ): Promise<{ account: AuthenticatedStaff }> {
  70:     const account = await this.verify(request);
  71:     response.setHeader("Cache-Control", "no-store");
  72: 
  73:     return { account };
  74:   }
  75: 
  76:   @Delete()
  77:   @HttpCode(HttpStatus.NO_CONTENT)
  78:   async logout(
  79:     @Req() request: Request,
  80:     @Res({ passthrough: true }) response: Response,
  81:   ): Promise<void> {
  82:     await this.logoutUseCase.execute(
  83:       readSessionToken(request, this.settings.cookieName),
  84:     );
  85:     clearSessionCookie(response, this.settings);
  86:   }
  87: 
  88:   private async verify(request: Request): Promise<AuthenticatedStaff> {
  89:     const account = await this.verifySessionUseCase.execute(
  90:       readSessionToken(request, this.settings.cookieName),
  91:     );
  92: 
  93:     if (!account) {
  94:       throw new UnauthorizedException("Sesión no válida");
  95:     }
  96: 
  97:     return account;
  98:   }
  99: }
 100: 
 101: function parseLoginCommand(body: unknown): LoginCommand {
 102:   if (typeof body !== "object" || body === null) {
 103:     throw new BadRequestException("Correo y contraseña son obligatorios");
 104:   }
 105: 
 106:   const { email, password } = body as Record<string, unknown>;
 107: 
 108:   if (
 109:     typeof email !== "string" ||
 110:     typeof password !== "string" ||
 111:     email.trim() === "" ||
 112:     password === ""
 113:   ) {
 114:     throw new BadRequestException("Correo y contraseña son obligatorios");
 115:   }
 116: 
 117:   return { email, password };
 118: }
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 31 | Prefijo de ruta: `POST`, `GET` y `DELETE` cuelgan de `/auth/session`. |
| 40–46 | `POST` inicia sesión. `@HttpCode(200)` evita el `201` por defecto de Nest. El cuerpo llega como `unknown` y se valida antes de usarlo. |
| 48–56 | Ejecuta el caso de uso, escribe la cookie y devuelve la cuenta más el vencimiento. `Cache-Control: no-store` impide guardar la respuesta en cachés. |
| 57–62 | Traduce el error de dominio a `401` y deja pasar cualquier otro error, que Nest convertirá en `500`. |
| 65–74 | `GET` verifica la cookie y devuelve la cuenta; sin sesión lanza `401`. |
| 76–86 | `DELETE` revoca en el servidor y borra la cookie; responde `204` sin cuerpo. |
| 88–98 | Verificación compartida por `GET`. |
| 101–118 | Validación mínima del cuerpo: objeto, cadenas no vacías. La contraseña no se recorta porque los espacios pueden ser parte de ella. |

**Por qué `@Res({ passthrough: true })`.** Permite escribir la cookie en la respuesta real sin tomar control completo de ella: Nest sigue serializando el valor que devuelve el método.

---

## 2.9. `auth.module.ts` y cableado

**Propósito.** Unir puertos con adaptadores y exponer el guarda para los módulos siguientes.

```ts
   1: import { Module } from "@nestjs/common";
   2: import { LoginUseCase } from "./application/login.use-case.js";
   3: import { LogoutUseCase } from "./application/logout.use-case.js";
   4: import { SessionSettings } from "./application/session-settings.js";
   5: import { VerifySessionUseCase } from "./application/verify-session.use-case.js";
   6: import { Clock } from "./domain/clock.js";
   7: import { PasswordHasher } from "./domain/password-hasher.js";
   8: import { SessionTokenService } from "./domain/session-token-service.js";
   9: import { StaffAccountRepository } from "./domain/staff-account.js";
  10: import { StaffSessionRepository } from "./domain/staff-session.js";
  11: import { AuthController } from "./http/auth.controller.js";
  12: import { SessionAuthGuard } from "./http/session-auth.guard.js";
  13: import { CryptoSessionTokenService } from "./infrastructure/crypto-session-token-service.js";
  14: import { OracleStaffAccountRepository } from "./infrastructure/oracle-staff-account.repository.js";
  15: import { OracleStaffSessionRepository } from "./infrastructure/oracle-staff-session.repository.js";
  16: import { ScryptPasswordHasher } from "./infrastructure/scrypt-password-hasher.js";
  17: import { SystemClock } from "./infrastructure/system-clock.js";
  18: 
  19: @Module({
  20:   controllers: [AuthController],
  21:   providers: [
  22:     LoginUseCase,
  23:     LogoutUseCase,
  24:     VerifySessionUseCase,
  25:     SessionAuthGuard,
  26:     { provide: StaffAccountRepository, useClass: OracleStaffAccountRepository },
  27:     { provide: StaffSessionRepository, useClass: OracleStaffSessionRepository },
  28:     { provide: PasswordHasher, useClass: ScryptPasswordHasher },
  29:     { provide: SessionTokenService, useClass: CryptoSessionTokenService },
  30:     { provide: Clock, useClass: SystemClock },
  31:     { provide: SessionSettings, useFactory: readSessionSettings },
  32:   ],
  33:   exports: [SessionAuthGuard, VerifySessionUseCase, SessionSettings],
  34: })
  35: export class AuthModule {}
  36: 
  37: function readSessionSettings(): SessionSettings {
  38:   const ttlHours = Number(process.env.SESSION_TTL_HOURS ?? 12);
  39: 
  40:   if (!Number.isFinite(ttlHours) || ttlHours <= 0) {
  41:     throw new Error("SESSION_TTL_HOURS debe ser un número positivo.");
  42:   }
  43: 
  44:   return new SessionSettings(
  45:     process.env.SESSION_COOKIE_NAME ?? "margret_session",
  46:     ttlHours * 60 * 60 * 1000,
  47:     process.env.NODE_ENV === "production",
  48:   );
  49: }
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 19–20 | Registra el controlador del módulo. |
| 21–31 | Declara casos de uso y guarda, y conecta cada puerto con su adaptador. `provide` es el token; `useClass` dice qué clase lo implementa. |
| 33 | Exporta lo que otros módulos necesitan: el guarda, la verificación y la configuración. |
| 37–43 | Lee la vigencia de sesión y falla al arrancar si el valor no es un número positivo. Es mejor fallar aquí que aceptar sesiones de duración absurda. |
| 44–48 | Nombre de cookie por defecto, duración en milisegundos y `Secure` solo en producción. |

**Este archivo es el mapa del módulo.** Si alguien pregunta «¿quién implementa `PasswordHasher`?», la respuesta está en una línea, no repartida por el código.

---

## 2.10. Herramientas de consola

### `arguments.ts`

**Propósito.** Leer un argumento `--nombre=valor` o `--nombre valor` sin dependencias.

```ts
   1: export function readArgument(name: string): string | undefined {
   2:   const inlinePrefix = `--${name}=`;
   3:   const inline = process.argv.find((argument) => argument.startsWith(inlinePrefix));
   4: 
   5:   if (inline) {
   6:     return inline.slice(inlinePrefix.length);
   7:   }
   8: 
   9:   const index = process.argv.indexOf(`--${name}`);
  10:   return index === -1 ? undefined : process.argv[index + 1];
  11: }
```

| Líneas | Qué hace |
| --- | --- |
| 2–7 | Busca la forma `--email=algo` y devuelve lo que sigue al signo igual. |
| 9–10 | Si no está, busca `--email algo` y toma el siguiente argumento. |

### `hidden-prompt.ts`

**Propósito.** Pedir una contraseña por consola sin mostrarla.

```ts
   1: import { createInterface } from "node:readline";
   2: 
   3: export function promptHidden(question: string): Promise<string> {
   4:   return new Promise((resolve) => {
   5:     const readline = createInterface({
   6:       input: process.stdin,
   7:       output: process.stdout,
   8:       terminal: true,
   9:     });
  10: 
  11:     // readline escribe cada tecla con _writeToOutput; se descarta para no mostrarla.
  12:     const internal = readline as unknown as {
  13:       _writeToOutput?: (text: string) => void;
  14:     };
  15:     const original = internal._writeToOutput?.bind(readline);
  16: 
  17:     if (original) {
  18:       internal._writeToOutput = (text: string) => {
  19:         if (text.includes(question)) {
  20:           original(text);
  21:         }
  22:       };
  23:     }
  24: 
  25:     readline.question(question, (answer) => {
  26:       if (original) {
  27:         internal._writeToOutput = original;
  28:       }
  29:       readline.close();
  30:       process.stdout.write("\n");
  31:       resolve(answer);
  32:     });
  33:   });
  34: }
```

| Líneas | Qué hace |
| --- | --- |
| 3–9 | Abre una interfaz de lectura en modo terminal. |
| 11–23 | Sustituye el escritor interno de readline: deja pasar la pregunta y descarta las teclas. Si la versión de Node no expone ese método, se comporta como una pregunta normal en lugar de romperse. |
| 25–32 | Al responder, restaura el escritor, cierra la interfaz, imprime un salto de línea y resuelve la promesa. |

### `migrate.ts`

**Propósito.** Aplicar los `.sql` pendientes en orden y registrarlos. Es un mini sistema de migraciones, sin dependencias.

```ts
   1: import { readdir, readFile } from "node:fs/promises";
   2: import path from "node:path";
   3: import oracledb, { type Connection } from "oracledb";
   4: import { loadEnvironment, readDatabaseSettings } from "../configuration/environment.js";
   5: 
   6: const MIGRATIONS_DIRECTORY = path.resolve(__dirname, "../../migrations");
   7: 
   8: async function main(): Promise<void> {
   9:   loadEnvironment();
  10: 
  11:   const connection = await oracledb.getConnection(readDatabaseSettings());
  12: 
  13:   try {
  14:     await ensureMigrationsTable(connection);
  15:     const applied = await readAppliedMigrations(connection);
  16:     const files = (await readdir(MIGRATIONS_DIRECTORY))
  17:       .filter((file) => file.endsWith(".sql"))
  18:       .sort();
  19: 
  20:     for (const file of files) {
  21:       if (applied.has(file)) {
  22:         console.log(`= ${file}`);
  23:         continue;
  24:       }
  25: 
  26:       await applyMigration(connection, file);
  27:       console.log(`+ ${file}`);
  28:     }
  29: 
  30:     console.log("Migraciones al día.");
  31:   } finally {
  32:     await connection.close();
  33:   }
  34: }
  35: 
  36: async function ensureMigrationsTable(connection: Connection): Promise<void> {
  37:   const existing = await connection.execute(
  38:     `SELECT 1 FROM user_tables WHERE table_name = 'SCHEMA_MIGRATIONS'`,
  39:   );
  40: 
  41:   if (existing.rows && existing.rows.length > 0) {
  42:     return;
  43:   }
  44: 
  45:   await connection.execute(
  46:     `CREATE TABLE schema_migrations (
  47:        filename VARCHAR2(255) NOT NULL,
  48:        applied_at TIMESTAMP WITH TIME ZONE DEFAULT SYSTIMESTAMP NOT NULL,
  49:        CONSTRAINT schema_migrations_pk PRIMARY KEY (filename)
  50:      )`,
  51:   );
  52: }
  53: 
  54: async function readAppliedMigrations(connection: Connection): Promise<Set<string>> {
  55:   const result = await connection.execute<[string]>(
  56:     `SELECT filename FROM schema_migrations`,
  57:   );
  58: 
  59:   return new Set((result.rows ?? []).map(([filename]) => filename));
  60: }
  61: 
  62: async function applyMigration(connection: Connection, file: string): Promise<void> {
  63:   const sql = await readFile(path.join(MIGRATIONS_DIRECTORY, file), "utf8");
  64: 
  65:   for (const statement of splitStatements(sql)) {
  66:     await connection.execute(statement);
  67:   }
  68: 
  69:   await connection.execute(
  70:     `INSERT INTO schema_migrations (filename) VALUES (:filename)`,
  71:     { filename: file },
  72:     { autoCommit: true },
  73:   );
  74: }
  75: 
  76: function splitStatements(sql: string): string[] {
  77:   return sql
  78:     .split(/\r?\n/)
  79:     .map((line) => line.replace(/--.*$/, ""))
  80:     .join("\n")
  81:     .split(/;\s*(?:\r?\n|$)/)
  82:     .map((statement) => statement.trim())
  83:     .filter((statement) => statement.length > 0);
  84: }
  85: 
  86: main().catch((error: unknown) => {
  87:   console.error(error);
  88:   process.exitCode = 1;
  89: });
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 6 | Resuelve la carpeta `migrations` a partir de `dist/tools`: funciona igual desde cualquier directorio de trabajo. |
| 8–12 | Carga entorno, toma una conexión directa (no pool: es un proceso corto) y prepara el `finally`. |
| 14–18 | Crea la tabla de control si falta y lee qué archivos ya se aplicaron. Orden alfabético: por eso los nombres llevan prefijo numérico. |
| 20–28 | Aplica solo los pendientes y distingue en consola `=` (ya estaba) de `+` (aplicado ahora). |
| 36–52 | Busca `SCHEMA_MIGRATIONS` en `user_tables`; si no existe, la crea. Evita el bloque PL/SQL que complicaría el separador de sentencias. |
| 54–60 | Convierte los nombres aplicados en un `Set` para consultarlos rápido. |
| 62–74 | Ejecuta cada sentencia y registra el archivo **después** de terminar, con `autoCommit`. |
| 76–84 | Separador simple: quita comentarios `--`, corta por `;` al final de línea y descarta vacíos. Suficiente para SQL de migración controlado. |
| 86–89 | Si algo falla, imprime el error y termina con código 1 para que el comando se note. |

### `create-staff-account.ts`

**Propósito.** Dar de alta una cuenta interna fuera del panel, con contraseña oculta y hash scrypt.

```ts
   1: import { randomUUID } from "node:crypto";
   2: import oracledb from "oracledb";
   3: import { loadEnvironment, readDatabaseSettings } from "../configuration/environment.js";
   4: import { normalizeEmail } from "../modules/auth/domain/staff-account.js";
   5: import { ScryptPasswordHasher } from "../modules/auth/infrastructure/scrypt-password-hasher.js";
   6: import { readArgument } from "./arguments.js";
   7: import { promptHidden } from "./hidden-prompt.js";
   8: 
   9: const MIN_PASSWORD_LENGTH = 12;
  10: 
  11: async function main(): Promise<void> {
  12:   loadEnvironment();
  13: 
  14:   const email = normalizeEmail(readArgument("email") ?? "");
  15:   if (!email.includes("@")) {
  16:     throw new Error("Indica el correo de la cuenta con --email=<correo>.");
  17:   }
  18: 
  19:   const password = await resolvePassword();
  20:   const passwordHash = await new ScryptPasswordHasher().hash(password);
  21:   const connection = await oracledb.getConnection(readDatabaseSettings());
  22: 
  23:   try {
  24:     await connection.execute(
  25:       `INSERT INTO staff_accounts (id, email, password_hash)
  26:        VALUES (:id, :email, :passwordHash)`,
  27:       { id: randomUUID(), email, passwordHash },
  28:       { autoCommit: true },
  29:     );
  30:     console.log(`Cuenta creada: ${email}`);
  31:   } catch (error) {
  32:     if (isUniqueViolation(error)) {
  33:       throw new Error(`Ya existe una cuenta con el correo ${email}.`);
  34:     }
  35:     throw error;
  36:   } finally {
  37:     await connection.close();
  38:   }
  39: }
  40: 
  41: async function resolvePassword(): Promise<string> {
  42:   const fromEnvironment = process.env.STAFF_PASSWORD;
  43:   const password = fromEnvironment ?? (await promptHidden("Contraseña: "));
  44: 
  45:   if (!fromEnvironment) {
  46:     const confirmation = await promptHidden("Repite la contraseña: ");
  47:     if (password !== confirmation) {
  48:       throw new Error("Las contraseñas no coinciden.");
  49:     }
  50:   }
  51: 
  52:   if (password.length < MIN_PASSWORD_LENGTH) {
  53:     throw new Error(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`);
  54:   }
  55: 
  56:   return password;
  57: }
  58: 
  59: function isUniqueViolation(error: unknown): boolean {
  60:   return (
  61:     typeof error === "object" &&
  62:     error !== null &&
  63:     "errorNum" in error &&
  64:     error.errorNum === 1
  65:   );
  66: }
  67: 
  68: main().catch((error: unknown) => {
  69:   console.error(error instanceof Error ? error.message : error);
  70:   process.exitCode = 1;
  71: });
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 9 | Política mínima de longitud. No reemplaza una política completa, pero evita claves triviales. |
| 11–18 | Carga entorno y valida el correo antes de tocar la base. |
| 19–20 | Obtiene la contraseña y la convierte en hash; el texto plano no sale de esta función. |
| 23–30 | Inserta id UUID generado por Node, correo normalizado y hash, y confirma. |
| 31–35 | Detecta la violación de unicidad de Oracle (`ORA-00001`) y explica que la cuenta ya existe. Nunca sobrescribe. |
| 36–38 | Cierra la conexión pase lo que pase. |
| 41–57 | Prioriza `STAFF_PASSWORD` para automatización; si no existe, pide dos veces por consola y exige coincidencia y longitud. |
| 59–66 | Comprueba de forma segura que el error es de Oracle y tiene el código 1. |
| 68–71 | Imprime solo el mensaje, no la traza, y marca el fallo. |

**Detalle de seguridad.** El script no es una ruta HTTP: no hay formulario público de alta. La cuenta se crea desde la máquina del equipo con acceso a la base.

---

## 2.11. `apps/api/.env.example`

**Propósito.** Documentar las claves que la API espera, sin secretos reales.

```bash
   1: # Copiar este archivo a .env para desarrollo local.
   2: PORT=3001
   3: WEB_ORIGIN=http://localhost:3000
   4: 
   5: # Deben coincidir con ORACLE_APP_USER y ORACLE_APP_PASSWORD del .env de la raíz.
   6: ORACLE_APP_USER=margret
   7: ORACLE_APP_PASSWORD=change-me-too
   8: ORACLE_CONNECT_STRING=localhost:1521/FREEPDB1
   9: 
  10: SESSION_COOKIE_NAME=margret_session
  11: SESSION_TTL_HOURS=12
```

| Líneas | Qué hace |
| --- | --- |
| 2–3 | Puerto de la API y origen permitido por CORS. |
| 6–8 | Credenciales y cadena de conexión. En tu entorno se ajusta a `localhost:1521/XEPDB1` si usas el PDB de Oracle 21c XE. |
| 10–11 | Nombre de la cookie y vigencia en horas. |

**Regla.** Este archivo sí se versiona porque solo tiene marcadores; el `.env` real está ignorado.

---

## 2.12. Pruebas

**Propósito.** Comprobar las reglas de sesión sin Oracle ni esperas reales.

Los archivos son `auth.use-cases.test.ts` y `auth-security.test.ts`. En lugar de copiar doscientas líneas de prueba, esta tabla resume qué cubre cada escenario y por qué existe:

| Escenario | Qué demuestra |
| --- | --- |
| Inicio con credenciales correctas | El token se crea, la cuenta coincide y el vencimiento es «ahora + TTL». |
| Correo con mayúsculas y espacios | La normalización evita cuentas duplicadas por formato. |
| Contraseña incorrecta | Se lanza `InvalidCredentialsError` y no se crea sesión. |
| Cuenta desconocida | Mismo error genérico; no se filtra si el correo existe. |
| Cuenta desactivada | Aunque la contraseña sea correcta, no hay acceso. |
| Cierre de sesión | Después de revocar, el mismo token deja de verificar. |
| Sesión vencida | Al avanzar el reloj fijo más allá del TTL, la verificación devuelve `null`. |
| Sin token | No consulta la base y devuelve `null`. |
| Hash de contraseña | Verifica la correcta, rechaza la incorrecta, produce sales distintas y tolera un hash corrupto. |
| Token de sesión | Dos tokens son distintos, el hash es determinista y mide 64 hex. |

**Cómo se sustituye la infraestructura.** Las pruebas usan repositorios en memoria, el reloj fijo y los adaptadores reales de scrypt y SHA-256. Así se prueba la regla y también la criptografía, sin depender de una base ni de la hora del sistema.

---

# Verificación del paso 2

**1. Compilar y probar.**

```bash
cd apps/api
npm run build
npm test
```

`build` debe pasar sin errores de tipos y `test` debe reportar 13 pruebas aprobadas.

**2. Preparar la base.** Con tu Oracle 21c disponible y `apps/api/.env` configurado:

```bash
npm run migrate
```

Debe imprimir `+ 001_staff_accounts_and_sessions.sql` la primera vez y `=` en ejecuciones posteriores. En SQL Developer puedes comprobar que existen `schema_migrations`, `staff_accounts` y `staff_sessions`.

**3. Crear una cuenta ficticia.**

```bash
npm run create-staff -- --email=operaciones@example.com
```

Escribe una contraseña de al menos 12 caracteres. En `staff_accounts` debe verse el hash, nunca el texto plano.

**4. Abrir y cerrar sesión.**

```bash
npm start
curl -i -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"operaciones@example.com","password":"<contraseña-ficticia>"}' \
  http://localhost:3001/auth/session
curl -i -b cookies.txt http://localhost:3001/auth/session
curl -i -X DELETE -b cookies.txt http://localhost:3001/auth/session
curl -i -b cookies.txt http://localhost:3001/auth/session   # debe responder 401
```

La primera respuesta debe traer `Set-Cookie` con `HttpOnly`. La segunda, la cuenta. La última, `401`.

**5. Desactivar la cuenta.**

```sql
UPDATE staff_accounts SET is_active = 0 WHERE email = 'operaciones@example.com';
```

Una sesión abierta debe dejar de conceder acceso en la siguiente petición. Vuelve a activarla con `1` al terminar.

---

# Lo que este paso deja preparado

| Pieza | Para qué sirve después |
| --- | --- |
| `SessionAuthGuard` | Proteger las rutas de pedidos en el paso 4 con una línea. |
| `@CurrentStaff()` | Saber qué cuenta registra o edita un pedido. |
| `OracleDatabase` | Reutilizar el pool en pedidos y líneas. |
| Migraciones versionadas | Añadir `002_orders_and_items.sql` sin repetir trabajo. |
| `npm test` | Base para pruebas de pedidos y concurrencia. |
| Cookie HTTP-only | El paso 3 la usa desde la web sin guardar tokens en JavaScript. |

# Lo que este paso no resuelve

- No hay pantalla de acceso ni redirección del panel: eso es el paso 3.
- No hay rutas de pedidos ni sus tablas: el paso 4 añade migración y módulo.
- No hay recuperación de contraseña ni administración web de cuentas.
- No hay límite de intentos de inicio de sesión; el panel es interno y de red controlada.

---

# Paso 3 — Acceso web y protección del panel

**Objetivo del paso.** Que el equipo entre al panel operativo desde la web con la cuenta interna creada en el paso 2, y que ninguna pantalla del panel se sirva sin una sesión válida. La portada `/` sigue siendo pública.

**Qué incluye este paso.** El cliente de API del servidor de Next, el manejo de la cookie de sesión, las Server Actions de inicio y cierre, el formulario de acceso, la ruta `/operacion/acceso`, el layout protegido de `/operacion`, las fuentes y tokens de marca y la guía de entorno. Al final, la verificación manual de los diez casos del paso.

**Qué no incluye.** No hay pedidos, ni tablas nuevas, ni formularios de alta o edición: eso empieza en el paso 4. Tampoco hay recuperación de contraseña, administración de cuentas desde la web ni roles.

**La idea de arquitectura.** El navegador no habla con la API. Todo lo que necesita sesión ocurre en el servidor de Next: componentes de servidor, Server Actions y lectura de cookies. La API queda detrás, en otro puerto, y solo Next la llama.

```text
Navegador ──► Next (3000) ──► API (3001) ──► Oracle (XEPDB1)
    │             │
    │             └─ guarda el token en una cookie HttpOnly
    └─ recibe HTML y su propia cookie; nunca ve el token
```

Ese dibujo explica las decisiones de este paso: Next actúa como **BFF** (*backend for frontend*), la sesión se guarda en una **cookie doble** y cada pantalla protegida **valida de verdad** contra la API antes de renderizar.

---

## 3.1. `apps/web/src/lib/api.ts`

**Propósito.** Centralizar la llamada a la API desde el servidor de Next y convertir un fallo de red en un error propio y reconocible.

```ts
   1: const API_BASE_URL = process.env.API_URL ?? "http://localhost:3001";
   2: 
   3: export class ApiUnavailableError extends Error {
   4:   constructor() {
   5:     super("No se pudo contactar la API.");
   6:     this.name = "ApiUnavailableError";
   7:   }
   8: }
   9: 
  10: /**
  11:  * Llamada a la API desde el servidor. El navegador nunca habla con la API directamente,
  12:  * así que la sesión no depende de CORS ni de cookies compartidas entre orígenes.
  13:  */
  14: export async function callApi(path: string, init: RequestInit = {}): Promise<Response> {
  15:   try {
  16:     return await fetch(`${API_BASE_URL}${path}`, init);
  17:   } catch {
  18:     throw new ApiUnavailableError();
  19:   }
  20: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | Lee `API_URL` del entorno del servidor. Si no está definida, usa `http://localhost:3001`, el puerto de la API en desarrollo. |
| 3–8 | Define `ApiUnavailableError`: un error con nombre propio para distinguir «la API no responde» de «la API respondió con un error». |
| 10–13 | Documenta la regla del paso: el navegador nunca llama a la API; por eso la sesión no depende de CORS ni de cookies compartidas entre orígenes. |
| 14–19 | `callApi` envuelve `fetch`. Solo el fallo de red lanza; un `404`, `401` o `500` sigue siendo una respuesta válida que el llamador decide cómo tratar. |

**Detalle que confunde.** `fetch` no lanza cuando la API responde `500`: lanza cuando no hay respuesta (servidor caído, DNS, puerto cerrado). Por eso el `try` de este archivo no sustituye a comprobar `response.ok`; son dos capas distintas y ambas existen.

**Por qué un BFF y no llamadas directas del navegador.** Hay cuatro razones y todas importan:

- **CORS y cookies entre puertos.** `3000` y `3001` son orígenes distintos. Una cookie emitida por la API no se comparte automáticamente con la web, y permitir credenciales entre orígenes obliga a configurar CORS con precisión en cada entorno.
- **Validación real, no aparente.** El frontend no se conforma con «hay una cookie». Pregunta a la API por la sesión en cada petición y solo entonces renderiza.
- **El token no toca JavaScript.** La respuesta de la API llega al servidor de Next, no al navegador. El token se queda en una cookie `HttpOnly`.
- **Un único punto de configuración.** Cambiar la URL de la API es cambiar `API_URL`, no decenas de `fetch` repartidos por componentes.

### BFF: qué es, cuándo se usa y qué cuesta

**No es una metodología ni una moda: es un patrón de arquitectura.** BFF significa *Backend For Frontend*: un backend dedicado a un tipo de cliente que habla con los servicios internos en su nombre. Lo popularizó SoundCloud hacia 2015 y hoy es habitual en arquitecturas con frontend separado. Aquí no se creó un servicio nuevo: el servidor de Next cumple ese papel.

**Cuándo es la opción natural y cuándo no.**

| Contexto | ¿BFF? | Motivo |
| --- | --- | --- |
| Next.js con una API separada | Sí | Los componentes de servidor y las Server Actions ya viven en el servidor; usarlo de fachada es el camino idiomático. |
| Varios clientes (web, móvil, TV) | Sí, uno por cliente | Cada interfaz recibe la forma de datos que necesita sin contaminar a las demás. |
| Tokens que no deben tocar el navegador | Sí | El token queda en el servidor y el cliente solo recibe una cookie `HttpOnly`. |
| Varias APIs internas que hay que agregar | Sí | El cliente hace una petición; el BFF compone varias. |
| Monolito full-stack sin API separada | No hace falta | No hay frontera que cruzar ni CORS que resolver. |
| SPA con OAuth y refresh tokens rotados | A veces no | La llamada directa con CORS bien configurado es una alternativa válida. |
| Un solo cliente y una API simple | Opcional | Se elige por seguridad y simplicidad operativa, no por obligación. |

**No lo usa todo proyecto bueno.** Hay proyectos excelentes con BFF y proyectos excelentes sin él. La decisión depende de las restricciones, no de una regla universal. Lo que sí sería difícil de defender es exponer el token al navegador o montar CORS con credenciales entre puertos solo para evitar esta capa.

**Qué es minimalista aquí y qué no.** `callApi` es un envoltorio pequeño, la doble cookie es un relevo simple del token y cada petición protegida valida contra la API. Eso es la versión mínima correcta del patrón, no un atajo. Lo que todavía no existe es endurecimiento que el producto pedirá más adelante: límite de intentos, CSRF explícito, caché corta de sesión, timeouts, reintentos y telemetría.

**Los costes que hay que asumir.**

- **Un salto más.** Cada validación de sesión es una llamada adicional a la API.
- **Dos sesiones que mantener coherentes.** La cookie del navegador y la sesión de Oracle deben vencer a la vez y revocarse juntas.
- **Más infraestructura.** Son dos procesos que desplegar, observar y depurar.
- **Riesgo de segundo monolito.** Si el BFF acumula reglas de pedidos, deja de ser una fachada y se convierte en otra aplicación que mantener.
- **Depuración más larga.** Un fallo puede estar en el navegador, en Next, en la API o en Oracle.

**Cuándo conviene revisar la decisión.** Si el BFF empieza a contener reglas de negocio, si aparece un cliente móvil que necesita otra forma de datos, si la validación por petición se vuelve un cuello de botella o si se añaden formularios desde otros orígenes. Ninguno de esos casos existe en el paso 3.

**Veredicto para este proyecto.** Es una decisión robusta y bien fundada, no una solución improvisada por estar empezando. Es el uso idiomático del servidor de Next y elimina dos problemas reales desde el primer día: el token fuera del alcance de JavaScript y CORS con credenciales entre puertos. La implementación es pequeña porque el paso 3 no necesita más; la base es la correcta para construir los pedidos encima.

---

## 3.2. `apps/web/src/features/auth/types.ts`

**Propósito.** Definir los dos tipos que comparten la sesión y el formulario: la cuenta que la interfaz muestra y el estado que devuelve la acción de acceso.

```ts
   1: export interface StaffAccount {
   2:   id: string;
   3:   email: string;
   4: }
   5: 
   6: export interface LoginState {
   7:   email: string;
   8:   message: string | null;
   9: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–4 | `StaffAccount` contiene solo lo que la interfaz necesita: identificador y correo. El hash de contraseña y el token viven en la API y nunca viajan a la vista. |
| 6–9 | `LoginState` es el estado que `useActionState` mantiene entre envíos: el correo para repoblarlo y un mensaje de error, o `null` cuando no hay error. |

**Por qué el estado no guarda la contraseña.** La acción devuelve `LoginState` al navegador. Todo lo que esté ahí es visible en el cliente, así que la contraseña no forma parte del estado: se lee del formulario, se envía a la API y se descarta.

---

## 3.3. `apps/web/src/features/auth/session.ts`

**Propósito.** Ser la frontera de seguridad de la web: iniciar sesión contra la API, guardar el token en una cookie `HttpOnly`, validar la sesión en cada petición y cerrarla en ambos lados.

```ts
   1: import { cookies } from "next/headers";
   2: import { callApi } from "@/lib/api";
   3: import type { StaffAccount } from "./types";
   4: 
   5: export const SESSION_COOKIE = "margret_session";
   6: 
   7: interface SessionPayload {
   8:   account: StaffAccount;
   9:   expiresAt: string;
  10: }
  11: 
  12: export type SignInOutcome =
  13:   | { ok: true }
  14:   | { ok: false; reason: "invalid_credentials" | "unavailable" };
  15: 
  16: /**
  17:  * Inicia sesión contra la API y guarda el token en una cookie HTTP-only del propio frontend.
  18:  * El navegador nunca recibe el token en el cuerpo de la respuesta.
  19:  */
  20: export async function signIn(email: string, password: string): Promise<SignInOutcome> {
  21:   let response: Response;
  22: 
  23:   try {
  24:     response = await callApi("/auth/session", {
  25:       method: "POST",
  26:       headers: { "Content-Type": "application/json" },
  27:       body: JSON.stringify({ email, password }),
  28:     });
  29:   } catch {
  30:     return { ok: false, reason: "unavailable" };
  31:   }
  32: 
  33:   if (response.status === 400 || response.status === 401) {
  34:     return { ok: false, reason: "invalid_credentials" };
  35:   }
  36:   if (!response.ok) {
  37:     return { ok: false, reason: "unavailable" };
  38:   }
  39: 
  40:   const payload = (await response.json()) as SessionPayload;
  41:   const token = readSessionToken(response);
  42:   if (!token) {
  43:     return { ok: false, reason: "unavailable" };
  44:   }
  45: 
  46:   const store = await cookies();
  47:   store.set(SESSION_COOKIE, token, {
  48:     httpOnly: true,
  49:     sameSite: "lax",
  50:     secure: process.env.NODE_ENV === "production",
  51:     path: "/",
  52:     expires: new Date(payload.expiresAt),
  53:   });
  54: 
  55:   return { ok: true };
  56: }
  57: 
  58: /** Valida la sesión contra la API. Falla cerrado: cualquier error devuelve null. */
  59: export async function getSessionAccount(): Promise<StaffAccount | null> {
  60:   const store = await cookies();
  61:   const token = store.get(SESSION_COOKIE)?.value;
  62:   if (!token) {
  63:     return null;
  64:   }
  65: 
  66:   try {
  67:     const response = await callApi("/auth/session", {
  68:       headers: { Cookie: sessionCookieHeader(token) },
  69:     });
  70:     if (!response.ok) {
  71:       return null;
  72:     }
  73: 
  74:     const payload = (await response.json()) as { account?: StaffAccount };
  75:     return payload.account ?? null;
  76:   } catch {
  77:     return null;
  78:   }
  79: }
  80: 
  81: /** Borra la cookie local y, si se puede, revoca la sesión en Oracle. */
  82: export async function signOut(): Promise<void> {
  83:   const store = await cookies();
  84:   const token = store.get(SESSION_COOKIE)?.value;
  85:   store.delete(SESSION_COOKIE);
  86: 
  87:   if (!token) {
  88:     return;
  89:   }
  90: 
  91:   try {
  92:     await callApi("/auth/session", {
  93:       method: "DELETE",
  94:       headers: { Cookie: sessionCookieHeader(token) },
  95:     });
  96:   } catch {
  97:     // La cookie ya no existe: la sesión remota caduca por su cuenta.
  98:   }
  99: }
 100: 
 101: function sessionCookieHeader(token: string): string {
 102:   return `${SESSION_COOKIE}=${token}`;
 103: }
 104: 
 105: function readSessionToken(response: Response): string | null {
 106:   const header = response.headers.get("set-cookie");
 107:   const pair = header?.split(";")[0];
 108:   if (!pair) {
 109:     return null;
 110:   }
 111: 
 112:   const separator = pair.indexOf("=");
 113:   const value = separator === -1 ? "" : pair.slice(separator + 1);
 114:   return value.length > 0 ? value : null;
 115: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–3 | Importa `cookies()` de Next, el cliente de API y el tipo de cuenta. |
| 5 | El nombre de la cookie del frontend: `margret_session`. |
| 7–10 | Forma de la respuesta de la API al iniciar sesión: cuenta y fecha de vencimiento. |
| 12–14 | `SignInOutcome` es una unión discriminada con tres resultados posibles: éxito, credenciales inválidas o API no disponible. No hay un cuarto caso «acceso concedido por duda». |
| 16–19 | Comentario que fija la intención: el token se guarda en una cookie del frontend y el navegador no lo recibe en el cuerpo. |
| 20–21 | `signIn` declara la respuesta antes del `try` para poder usarla después. |
| 23–28 | `POST /auth/session` con correo y contraseña en JSON. |
| 29–31 | Si la API no responde, devuelve `unavailable`. No lanza hacia la acción. |
| 33–35 | `400` y `401` significan credenciales inválidas. Es el único caso que puede mostrarse como error del usuario. |
| 36–38 | Cualquier otro estado no exitoso (`5xx`, `403`, etc.) se trata como API no disponible: nunca como acceso válido. |
| 40–44 | Lee el cuerpo con la cuenta y el vencimiento, y extrae el token de `Set-Cookie`. Si falta el token, falla cerrado con `unavailable`. |
| 46–53 | Escribe la cookie del frontend: `HttpOnly`, `SameSite=Lax`, `Secure` en producción, disponible en todo el sitio y con el vencimiento que dictó la API. |
| 55 | Solo aquí se declara el éxito. |
| 59–64 | `getSessionAccount` lee la cookie local. Sin token no hay nada que validar: devuelve `null`. |
| 66–72 | Llama a `GET /auth/session` enviando el token como cabecera `Cookie`. Si la API dice que no, devuelve `null`. |
| 74–75 | Si la API confirma, devuelve la cuenta; si el cuerpo no la trae, `null`. |
| 76–78 | Cualquier excepción (red, JSON inválido) también devuelve `null`. Ese es el fallo cerrado. |
| 82–85 | `signOut` lee el token y **borra primero** la cookie local. |
| 87–89 | Si no había token, el cierre local ya está hecho y no hay nada remoto que revocar. |
| 91–95 | Si había token, pide a la API que revoque la sesión en Oracle. |
| 96–98 | Si la API no responde, el cierre local se mantiene: la sesión remota caducará por su cuenta. |
| 101–103 | Construye la cabecera `Cookie` para la llamada servidor a servidor. |
| 105–114 | Extrae el valor de `Set-Cookie`: toma el primer par antes de `;`, busca `=` y devuelve lo que sigue. No necesita un analizador de cookies completo porque solo quiere el token. |

**La doble cookie.** La API emite su propia cookie `margret_session` en el puerto `3001`. Esa respuesta no la ve el navegador: la recibe Next. Next toma el token y escribe **otra** cookie con el mismo nombre en el puerto `3000`, esta vez con `HttpOnly`. Son dos cookies de orígenes distintos, y el navegador solo guarda la de Next. Por eso `document.cookie` no muestra el token: JavaScript no puede leer una cookie `HttpOnly`, ni siquiera la que él mismo almacena.

**Por qué `getSessionAccount` no se fía de la cookie.** Que exista una cookie no significa que la sesión siga viva: pudo ser revocada, la cuenta pudo desactivarse o el token pudo vencer. La única respuesta fiable es la de la API. La web pregunta en cada petición y trata cualquier duda como ausencia de sesión.

**Fallo cerrado, en una frase.** Todo camino que no sea «la API confirmó la cuenta» termina en `null`, y `null` significa «no hay acceso». No hay excepciones ni valores por defecto permisivos.

**Por qué el vencimiento se copia de la API.** La cookie del navegador y la sesión de Oracle deben caducar a la vez. Si la cookie durara más, la web haría peticiones con un token muerto; si durara menos, el usuario perdería la sesión antes de tiempo. La fecha viene de la respuesta, no se inventa en el frontend.

---

## 3.4. `apps/web/src/features/auth/actions.ts`

**Propósito.** Exponer las dos Server Actions que conectan el formulario con la sesión y decidir a dónde navegar después de cada resultado.

```ts
   1: "use server";
   2: 
   3: import { redirect } from "next/navigation";
   4: import { signIn, signOut } from "./session";
   5: import type { LoginState } from "./types";
   6: 
   7: const MESSAGES = {
   8:   missing: "Escribe tu correo y contraseña.",
   9:   invalid: "Correo o contraseña incorrectos.",
  10:   unavailable: "No se pudo iniciar sesión. Inténtalo de nuevo en un momento.",
  11: } as const;
  12: 
  13: export async function loginAction(
  14:   _previous: LoginState,
  15:   formData: FormData,
  16: ): Promise<LoginState> {
  17:   const email = String(formData.get("email") ?? "").trim();
  18:   const password = String(formData.get("password") ?? "");
  19: 
  20:   if (!email || !password) {
  21:     return { email, message: MESSAGES.missing };
  22:   }
  23: 
  24:   const outcome = await signIn(email, password);
  25: 
  26:   if (!outcome.ok) {
  27:     return {
  28:       email,
  29:       message:
  30:         outcome.reason === "invalid_credentials" ? MESSAGES.invalid : MESSAGES.unavailable,
  31:     };
  32:   }
  33: 
  34:   redirect("/operacion");
  35: }
  36: 
  37: export async function logoutAction(): Promise<void> {
  38:   await signOut();
  39:   redirect("/operacion/acceso");
  40: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | `"use server"` marca todo el módulo como Server Actions: estas funciones se ejecutan en el servidor y el cliente solo recibe una referencia. |
| 3–5 | Importa `redirect`, los casos de uso de sesión y el tipo del estado. |
| 7–11 | Mensajes visibles agrupados en un objeto inmutable con `as const`. Un solo lugar para cambiar los textos. |
| 13–16 | Firma que exige `useActionState`: estado anterior (ignorado, por eso `_previous`) y `formData`. Devuelve el siguiente `LoginState`. |
| 17–18 | Lee y normaliza los campos. El correo se recorta; la contraseña no, porque los espacios pueden ser parte válida. |
| 20–22 | Si falta algún campo, devuelve el error conservando el correo. |
| 24 | Ejecuta el inicio de sesión. `signIn` no lanza: devuelve un resultado. |
| 26–32 | Traduce el resultado a un mensaje. Credenciales inválidas y fallo de API tienen textos distintos. |
| 34 | Solo tras un éxito real redirige al panel. |
| 37–39 | Cierre de sesión: revoca, borra la cookie local y vuelve a la pantalla de acceso. |

**Por qué `redirect` va fuera del `try`.** `redirect()` no devuelve un valor: interrumpe el render lanzando una señal interna que Next reconoce. Si estuviera dentro de un `try/catch` genérico, el `catch` la atraparía y el usuario se quedaría en el formulario sin entender por qué no pasó nada. En este archivo no hay ningún `try`: `signIn` ya convirtió los fallos en un resultado, y la redirección vive en el camino normal, fuera de cualquier captura.

**Por qué la lógica está partida.** `session.ts` sabe **cómo** hablar con la API y qué hacer con la cookie. `actions.ts` sabe **qué** mostrar y **cuándo** navegar. Separarlos permite probar la sesión sin React y cambiar los textos sin tocar la seguridad.

**Detalle sobre `logoutAction`.** No recibe estado ni formulario: se usa como `action` de un `<form>`. El cierre local ocurre dentro de `signOut`, y la redirección posterior es la misma regla: fuera de un `try`.

---

## 3.5. `apps/web/src/features/auth/login-form.tsx`

**Propósito.** El único componente cliente del acceso: mantiene el estado del formulario, muestra el error y bloquea el botón mientras se envía.

```tsx
   1: "use client";
   2: 
   3: import { useActionState } from "react";
   4: import { useFormStatus } from "react-dom";
   5: import { loginAction } from "./actions";
   6: import type { LoginState } from "./types";
   7: 
   8: const INITIAL_STATE: LoginState = { email: "", message: null };
   9: 
  10: const FIELD_CLASS =
  11:   "w-full rounded-sm border border-brand-wine/25 bg-white px-3 py-2 text-base text-brand-wine outline-none focus-visible:border-brand-wine focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-wine";
  12: 
  13: export function LoginForm() {
  14:   const [state, formAction] = useActionState(loginAction, INITIAL_STATE);
  15:   const hasError = state.message !== null;
  16: 
  17:   return (
  18:     <form action={formAction} className="flex flex-col gap-5">
  19:       {hasError ? (
  20:         <p
  21:           id="login-error"
  22:           role="alert"
  23:           className="rounded-sm border-l-4 border-brand-raspberry bg-brand-pink/40 px-3 py-2 text-sm text-brand-wine"
  24:         >
  25:           {state.message}
  26:         </p>
  27:       ) : null}
  28: 
  29:       <div className="flex flex-col gap-2">
  30:         <label htmlFor="email" className="text-sm font-medium text-brand-wine">
  31:           Correo
  32:         </label>
  33:         <input
  34:           id="email"
  35:           name="email"
  36:           type="email"
  37:           autoComplete="username"
  38:           defaultValue={state.email}
  39:           required
  40:           aria-invalid={hasError || undefined}
  41:           aria-describedby={hasError ? "login-error" : undefined}
  42:           className={FIELD_CLASS}
  43:         />
  44:       </div>
  45: 
  46:       <div className="flex flex-col gap-2">
  47:         <label htmlFor="password" className="text-sm font-medium text-brand-wine">
  48:           Contraseña
  49:         </label>
  50:         <input
  51:           id="password"
  52:           name="password"
  53:           type="password"
  54:           autoComplete="current-password"
  55:           required
  56:           aria-invalid={hasError || undefined}
  57:           aria-describedby={hasError ? "login-error" : undefined}
  58:           className={FIELD_CLASS}
  59:         />
  60:       </div>
  61: 
  62:       <SubmitButton />
  63:     </form>
  64:   );
  65: }
  66: 
  67: function SubmitButton() {
  68:   const { pending } = useFormStatus();
  69: 
  70:   return (
  71:     <button
  72:       type="submit"
  73:       disabled={pending}
  74:       className="mt-1 w-full rounded-sm bg-brand-wine px-4 py-3 text-base font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-wine disabled:opacity-60"
  75:     >
  76:       {pending ? "Entrando…" : "Entrar"}
  77:     </button>
  78:   );
  79: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | `"use client"`: este archivo necesita estado de React y eventos del navegador. La acción que invoca sigue siendo de servidor. |
| 3–6 | `useActionState` conecta el formulario con la Server Action; `useFormStatus` aporta el estado de envío; se importan la acción y el tipo. |
| 8 | Estado inicial: sin correo y sin mensaje. |
| 10–11 | Clase compartida por ambos campos: borde de marca, foco visible y tamaño de texto legible. Una sola definición evita que los campos se desalineen. |
| 13–15 | `useActionState` devuelve el estado y la acción que se pasa al `<form>`. `hasError` simplifica las condiciones. |
| 17–18 | El formulario usa `action={formAction}`: no hay `onSubmit` manual; React conecta el envío con la Server Action. |
| 19–27 | Bloque de error con `role="alert"` para que un lector de pantalla lo anuncie en cuanto aparece. El color no es el único indicador: hay texto. |
| 29–44 | Campo de correo con etiqueta visible, `autoComplete="username"`, correo repoblado desde el estado y atributos ARIA solo cuando hay error. |
| 46–60 | Campo de contraseña con etiqueta visible y `autoComplete="current-password"`. La contraseña nunca vuelve desde el servidor. |
| 62 | El botón vive en un componente aparte. |
| 67–79 | `SubmitButton` usa `useFormStatus`, que solo funciona dentro del `<form>`. Mientras `pending` está activo, el botón se deshabilita y el texto cambia a «Entrando…»; así se evita un doble envío. |

**Accesibilidad, sin adornos.** Los cuatro detalles que suelen faltar están aquí: `label htmlFor` unido al `id` del campo, `aria-invalid` cuando el valor es rechazado, `aria-describedby` apuntando al párrafo de error y `role="alert"` para anunciarlo. El foco se marca con `focus-visible`, no con `:focus`, para no ensuciar la navegación con ratón.

**Por qué el botón es otro componente.** `useFormStatus` lee el estado del formulario **padre**. Si se llamara en el mismo componente que renderiza el `<form>`, devolvería siempre `pending: false`. Separarlo es el patrón correcto.

**Por qué el correo vuelve y la contraseña no.** `defaultValue={state.email}` repuebla el campo con lo que devolvió la acción. La contraseña no se guarda en el estado ni se devuelve: si el intento falla, el usuario la vuelve a escribir. Es una decisión de seguridad, no un olvido.

---

## 3.6. `apps/web/src/app/operacion/acceso/page.tsx`

**Propósito.** Servir la pantalla de acceso y, si ya hay una sesión válida, no mostrarla: redirigir al panel.

```tsx
   1: import { redirect } from "next/navigation";
   2: import { LoginForm } from "@/features/auth/login-form";
   3: import { getSessionAccount } from "@/features/auth/session";
   4: 
   5: export const instant = false;
   6: 
   7: export default async function AccessPage() {
   8:   const account = await getSessionAccount();
   9:   if (account) {
  10:     redirect("/operacion");
  11:   }
  12: 
  13:   return (
  14:     <main className="flex flex-1 items-center justify-center bg-brand-cream px-4 py-12">
  15:       <section className="w-full max-w-sm">
  16:         <header className="mb-8 text-center">
  17:           <p className="font-display text-3xl leading-tight text-brand-wine">Margret Ayala</p>
  18:           <h1 className="mt-3 text-sm font-medium uppercase tracking-[0.18em] text-brand-raspberry">
  19:             Acceso al panel
  20:           </h1>
  21:         </header>
  22: 
  23:         <div className="rounded-sm border border-brand-wine/15 bg-white p-6 shadow-sm">
  24:           <p className="mb-6 text-sm text-brand-wine/80">
  25:             Entra con la cuenta interna asignada al equipo.
  26:           </p>
  27:           <LoginForm />
  28:         </div>
  29:       </section>
  30:     </main>
  31:   );
  32: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–3 | Importa la redirección, el formulario y la validación de sesión. |
| 5 | `instant = false` declara que este segmento puede bloquearse mientras lee datos de la petición. |
| 7–11 | La página es un componente de servidor asíncrono. Si `getSessionAccount` confirma una cuenta, redirige al panel antes de renderizar el formulario. |
| 13–14 | Fondo crema y contenido centrado; la tarjeta no crece más allá de `max-w-sm`. |
| 16–21 | Cabecera de marca: nombre en tipografía display y subtítulo en versalitas con el color frambuesa. |
| 23–28 | Tarjeta blanca con borde suave y el texto de ayuda. Dentro se monta `LoginForm`. |
| 30–32 | Cierre de la estructura. |

**Por qué `instant = false` y no un `<Suspense>`.** La página tiene una sola decisión: hay sesión o no la hay. Si se envolviera en `<Suspense>`, Next serviría primero un esqueleto y resolvería la sesión después, sin mejorar nada: el formulario no puede mostrarse antes de saber si hay que redirigir. `instant = false` es la salida documentada para un segmento que legítimamente depende de la petición; no fuerza caché ni cambia la sesión, solo permite que el segmento espere.

**La protección inversa.** Con sesión, `/operacion/acceso` redirige a `/operacion`. Sin ella, muestra el formulario. Así no queda una pantalla de acceso inútil para alguien que ya entró, y el botón «atrás» del navegador no devuelve a un formulario engañoso.

---

## 3.7. `apps/web/src/app/operacion/(panel)/layout.tsx` y `page.tsx`

**Propósito.** Proteger todas las pantallas del panel en un solo sitio y servir la portada interna de pedidos.

### El layout

```tsx
   1: import Link from "next/link";
   2: import { redirect } from "next/navigation";
   3: import { logoutAction } from "@/features/auth/actions";
   4: import { getSessionAccount } from "@/features/auth/session";
   5: 
   6: // La sesión se valida en cada petición: el panel nunca se sirve sin credenciales.
   7: export const instant = false;
   8: 
   9: export default async function PanelLayout({ children }: LayoutProps<"/operacion">) {
  10:   const account = await getSessionAccount();
  11:   if (!account) {
  12:     redirect("/operacion/acceso");
  13:   }
  14: 
  15:   return (
  16:     <div className="flex min-h-full flex-1 flex-col bg-brand-cream">
  17:       <header className="border-b border-brand-wine/15 bg-white">
  18:         <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
  19:           <div className="flex items-center gap-6">
  20:             <Link
  21:               href="/operacion"
  22:               className="font-display text-xl leading-none text-brand-wine focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-wine"
  23:             >
  24:               Margret Ayala
  25:             </Link>
  26:             <nav aria-label="Panel">
  27:               <Link
  28:                 href="/operacion"
  29:                 aria-current="page"
  30:                 className="border-b-2 border-brand-wine pb-0.5 text-sm font-semibold text-brand-wine"
  31:               >
  32:                 Pedidos
  33:               </Link>
  34:             </nav>
  35:           </div>
  36: 
  37:           <div className="flex items-center gap-3">
  38:             <span className="hidden text-sm text-brand-wine/70 sm:inline">{account.email}</span>
  39:             <form action={logoutAction}>
  40:               <button
  41:                 type="submit"
  42:                 className="rounded-sm border border-brand-wine px-3 py-1.5 text-sm font-medium text-brand-wine transition-colors hover:bg-brand-wine hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-wine"
  43:               >
  44:                 Cerrar sesión
  45:               </button>
  46:             </form>
  47:           </div>
  48:         </div>
  49:       </header>
  50: 
  51:       <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
  52:     </div>
  53:   );
  54: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–4 | `Link`, `redirect`, la acción de cierre y la validación de sesión. |
| 6–7 | Comentario y `instant = false`: la sesión se valida en cada petición; el panel no se sirve desde una copia estática. |
| 9 | `LayoutProps<"/operacion">` es el tipo generado por Next para las props de la ruta. Evita inventar tipos a mano. |
| 10–13 | La guarda: sin cuenta, redirección al acceso. Todo hijo del layout queda protegido sin repetir la comprobación. |
| 15–16 | Contenedor de altura completa con fondo crema. |
| 17–49 | Cabecera blanca: marca, navegación y acciones de cuenta. |
| 18–35 | Fila flexible que se envuelve en pantallas estrechas. El enlace de marca usa tipografía display; la navegación marca la sección activa con `aria-current="page"`. |
| 37–47 | Correo de la cuenta (oculto en móvil muy estrecho) y formulario de cierre que invoca `logoutAction`. |
| 51 | El contenido de cada página hija se renderiza aquí, con ancho máximo y relleno consistente. |
| 54 | Cierre del componente. |

**El grupo `(panel)`.** Los paréntesis significan **grupo de rutas**: organizan archivos y layouts sin añadir un segmento a la URL. `app/operacion/(panel)/page.tsx` responde en `/operacion`, y `app/operacion/acceso/page.tsx` queda fuera del grupo, por eso no hereda la guarda. Esa es la pieza que permite tener una pantalla pública de acceso y un panel protegido bajo el mismo prefijo.

**Por qué la guarda va en el layout.** Un layout envuelve a todas sus páginas. Al añadir en el paso 5 `/operacion/pedidos/nuevo`, `/operacion/pedidos/[orderId]` y las demás, ninguna puede olvidarse de comprobar la sesión: ya lo hizo el layout antes de renderizarlas.

**`instant = false` en el layout.** La lectura de `cookies()` ocurre aquí, no en cada página. Sin esta declaración, Cache Components señalaría el acceso a datos de petición al prerenderizar. Con ella, el segmento puede esperar a la validación; el resto de la aplicación sigue igual. No es una caché: es una excepción explícita y localizada.

### La portada del panel

```tsx
   1: export default function PanelHome() {
   2:   return (
   3:     <section className="flex flex-col gap-4">
   4:       <h1 className="font-display text-3xl text-brand-wine">Pedidos</h1>
   5:       <div className="rounded-sm border border-brand-wine/15 bg-white p-6">
   6:         <p className="text-sm text-brand-wine/80">
   7:           El registro y la consulta de pedidos se habilitan en el siguiente paso de la spec.
   8:         </p>
   9:       </div>
  10:     </section>
  11:   );
  12: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | Componente de servidor síncrono: no necesita datos propios. |
| 2–10 | Sección con título y tarjeta que explica que el registro llega en el siguiente paso. |
| 4 | Título en tipografía display y color vino. |
| 5–9 | Tarjeta con borde suave y texto secundario. |
| 11–12 | Cierre. |

**Por qué existe esta página vacía.** Da un destino real al inicio de sesión y permite verificar el recorrido completo: entrar, ver la cabecera con el correo y cerrar sesión. En el paso 4 se sustituye el contenido, no la protección.

---

## 3.8. `apps/web/src/app/globals.css` y `apps/web/src/app/layout.tsx`

**Propósito.** Cargar las fuentes de marca sin depender de Google y exponer los colores y tipografías como tokens de Tailwind.

### Los tokens

```css
   1: @import "tailwindcss";
   2: 
   3: :root {
   4:   --background: #f6ead1;
   5:   --foreground: #2b1017;
   6: }
   7: 
   8: @theme inline {
   9:   --color-background: var(--background);
  10:   --color-foreground: var(--foreground);
  11: 
  12:   --color-brand-wine: #631028;
  13:   --color-brand-pink: #f5b6be;
  14:   --color-brand-raspberry: #9d3352;
  15:   --color-brand-cream: #f6ead1;
  16: 
  17:   --font-sans: var(--font-montserrat);
  18:   --font-display: var(--font-bodoni);
  19: }
  20: 
  21: body {
  22:   background: var(--background);
  23:   color: var(--foreground);
  24:   font-family: var(--font-montserrat), system-ui, sans-serif;
  25: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | Carga Tailwind CSS 4. No hay otra cadena de procesamiento: el proyecto la configura en `next.config.ts`. |
| 3–6 | Variables base del documento: fondo crema y texto vino oscuro. |
| 8–19 | `@theme inline` conecta variables CSS con utilidades de Tailwind. |
| 9–10 | Expone `background` y `foreground` como colores utilitarios. |
| 12–15 | Los cuatro colores de marca: vino `#631028`, rosa `#f5b6be`, frambuesa `#9d3352` y crema `#f6ead1`. |
| 17–18 | `--font-sans` apunta a Montserrat y `--font-display` a Bodoni Moda. |
| 21–25 | Aplica fondo, color y Montserrat al `body`, con `system-ui` como respaldo si la fuente no carga. |

**Qué es un token.** El valor hexadecimal aparece una sola vez. Los componentes escriben `bg-brand-cream`, `text-brand-wine` o `font-display`, no `#f6ead1`. Cambiar la marca es cambiar cuatro líneas, no buscar colores por todo el proyecto.

### Las fuentes

```tsx
   1: import type { Metadata } from "next";
   2: import localFont from "next/font/local";
   3: import "./globals.css";
   4: 
   5: // Fuentes variables de marca, versionadas en references/marca/03_TIPOGRAFIAS.
   6: const bodoni = localFont({
   7:   src: "../../references/marca/03_TIPOGRAFIAS/Bodoni_Moda/BodoniModa-VariableFont_opsz,wght.ttf",
   8:   variable: "--font-bodoni",
   9:   display: "swap",
  10: });
  11: 
  12: const montserrat = localFont({
  13:   src: "../../references/marca/03_TIPOGRAFIAS/Montserrat/Montserrat-VariableFont_wght.ttf",
  14:   variable: "--font-montserrat",
  15:   display: "swap",
  16: });
  17: 
  18: export const metadata: Metadata = {
  19:   title: "Margret Ayala",
  20:   description: "Panel operativo de Margret Ayala.",
  21: };
  22: 
  23: export default function RootLayout({ children }: LayoutProps<"/">) {
  24:   return (
  25:     <html
  26:       lang="es"
  27:       className={`${bodoni.variable} ${montserrat.variable} h-full antialiased`}
  28:     >
  29:       <body className="min-h-full flex flex-col">{children}</body>
  30:     </html>
  31:   );
  32: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–3 | Metadatos de Next, `next/font/local` y la hoja global. |
| 5 | Comentario: las fuentes son variables y están versionadas en `references/marca/03_TIPOGRAFIAS`. |
| 6–10 | Carga Bodoni Moda desde el archivo local, con la variable `--font-bodoni` y `display: "swap"`. |
| 12–16 | Lo mismo con Montserrat y `--font-montserrat`. |
| 18–21 | Título y descripción del documento. |
| 23–31 | Layout raíz: `lang="es"`, las dos variables de fuente en el `<html>` y un `body` en columna que ocupa toda la altura. |
| 32 | Cierre. |

**Por qué `next/font/local`.** Las fuentes viven en el repositorio y las sirve el propio Next: no hay petición a Google, no hay parpadeo por bloqueo de terceros y la tipografía funciona en local sin red. `display: "swap"` muestra el texto con la fuente de respaldo mientras la de marca termina de cargar, en lugar de dejar el texto invisible.

**Fuentes variables.** Un solo archivo `.ttf` cubre todos los pesos. Por eso no hay que declarar `weight` en cada uso ni cargar varias variantes.

---

## 3.9. `apps/web/.env.example` y `.gitignore`

**Propósito.** Documentar la única variable que necesita la web y asegurar que el ejemplo se versiona mientras los entornos reales quedan fuera de Git.

```text
   1: # Copiar este archivo a .env para desarrollo local.
   2: # URL base de la API. El frontend llama a la API solo desde el servidor de Next.
   3: API_URL=http://localhost:3001
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1 | Indica cómo usarlo: copiar a `.env`. |
| 2 | Aclara la regla del BFF: el frontend llama a la API solo desde el servidor de Next. |
| 3 | `API_URL=http://localhost:3001`. No lleva prefijo `NEXT_PUBLIC_`, así que no se expone al navegador. |

**La regla del prefijo.** En Next, solo las variables con `NEXT_PUBLIC_` llegan al código del cliente. `API_URL` se lee en `lib/api.ts`, que se ejecuta en el servidor. Si se renombrara a `NEXT_PUBLIC_API_URL`, la URL de la API pasaría a formar parte del JavaScript público: no es un secreto, pero rompe la separación que sostiene este paso.

**El fragmento relevante de `apps/web/.gitignore`** (líneas 34–36 del archivo real):

```text
  34: # env files (can opt-in for committing if needed)
  35: .env*
  36: !.env.example
```

| Líneas | Qué hace |
| --- | --- |
| 34 | Comentario: los archivos de entorno se ignoran salvo que se decida lo contrario. |
| 35 | Ignora `.env`, `.env.local` y cualquier variante. |
| 36 | La negación devuelve `.env.example` al control de versiones: es documentación, no un secreto. |

**Por qué el ejemplo se versiona.** Sin él, una persona nueva no sabe qué variables existen. El archivo de ejemplo no contiene credenciales: solo nombres y valores locales seguros. El `.env` real, con la contraseña de Oracle o cualquier secreto, nunca se sube.

---

## 3.10. Verificación manual

El paso se comprobó con la web en `http://localhost:3000` (`npm run dev`), la API en `http://localhost:3001` (`node dist/main.js`) y Oracle nativo en Windows, base `XEPDB1`, con una cuenta ficticia activa.

| Caso | Resultado |
| --- | --- |
| `/operacion` sin sesión | `307` a `/operacion/acceso` |
| Contraseña incorrecta | Error visible, correo conservado, `aria-invalid` en los campos |
| Login correcto | Redirige a `/operacion`; el correo aparece en la cabecera |
| Recarga (F5) | La sesión se conserva |
| `/operacion/acceso` con sesión | Redirige al panel |
| Cerrar sesión | Vuelve al acceso; `/operacion` redirige otra vez |
| `STAFF_SESSIONS` tras cerrar sesión | `0` filas para la cuenta |
| `document.cookie` | No expone `margret_session` |
| Ancho de 360 px | `scrollWidth` = 360, sin desplazamiento horizontal |
| `/` | Sigue siendo pública |

**Qué demuestra cada bloque.** Las dos primeras filas prueban la guarda y el fallo cerrado del formulario. La tercera y la cuarta, el camino feliz y la persistencia de la sesión entre peticiones. La quinta evita el acceso redundante. La sexta y la séptima confirman que cerrar sesión revoca en Oracle, no solo borra la cookie del navegador. La octava demuestra que el token es inaccesible desde JavaScript. La novena cubre el requisito visual de 360 px, y la décima que el paso no cerró la portada pública.

**Sobre el build.** La compilación de `apps/web` se verificó con Node 24, como indica `.nvmrc`. Con Node 26, `next build` falla al prerenderizar con `Cannot read properties of null (reading 'useContext')`; es un problema conocido del entorno, no de este código.

---

# Lo que este paso deja preparado

| Pieza | Para qué sirve después |
| --- | --- |
| `getSessionAccount()` | El layout del panel valida la cuenta; la API protege las rutas de pedidos incluso si se invocan directamente. |
| `callApi()` | Punto común para `POST /orders` y `GET /orders/:id` (paso 4), y `GET /orders` (paso 6) desde el servidor web. |
| Layout de `(panel)` | Las rutas `/operacion/pedidos/...` heredan la guarda sin escribirla de nuevo. |
| Grupo de rutas `(panel)` | Separa acceso público y panel protegido bajo el mismo prefijo. |
| `LoginState` y el patrón de acciones | Los formularios de pedidos pueden devolver errores y conservar lo ingresado. |
| Tokens de marca y fuentes locales | Base visual de lista, detalle y formularios. |
| `.env.example` con `API_URL` | Documentar variables nuevas sin filtrar secretos. |

# Lo que este paso no resuelve

- No hay migración `002_orders_and_items.sql` ni módulo `orders`: eso abre el paso 4.
- No hay pantallas de alta, detalle, lista ni edición de pedidos: llegan en los pasos 5 a 8.
- No hay recuperación de contraseña, administración de cuentas desde la web ni roles.
- No hay pruebas automatizadas de la web: la verificación de este paso es manual; el recorrido E2E completo llega en el paso 8.
- No hay token CSRF explícito ni límite de intentos: la cookie es `SameSite=Lax`, las Server Actions validan el origen y el panel es interno.
- No hay refresco silencioso de la sesión: cuando vence, la siguiente validación devuelve `null` y redirige al acceso.

---

# Paso 4 — Registro persistente en Oracle

**Objetivo.** Crear un pedido y leerlo por identificador, con acceso reservado al equipo. En este paso todavía no hay pantallas ni edición.

## 4.1. Tablas y restricciones

| Archivo | Qué hace y por qué |
| --- | --- |
| [`002_orders_and_items.sql`](../apps/api/migrations/002_orders_and_items.sql) | `orders` guarda la cabecera: contacto, canal, fecha solicitada y versión inicial `1`. `order_items` guarda las prendas; la clave `(order_id, position)` conserva el orden de captura y la clave foránea las vincula al pedido. |
| [`003_order_text_constraints.sql`](../apps/api/migrations/003_order_text_constraints.sql) | Sustituye los `CHECK` que comparaban con `''` por `TRIM(...) IS NOT NULL`. En Oracle una cadena vacía se trata como `NULL`: la comparación anterior no rechazaba espacios. Se añade una migración porque `002` ya estaba aplicada y el ejecutor no vuelve a ejecutarla. |

`requested_date` se guarda como texto `YYYY-MM-DD` o `NULL`. La API valida que sea un día real del calendario; el `CHECK` comprueba el formato. No se convierte en un instante, así que una zona horaria distinta no cambia el día solicitado.

## 4.2. Del cuerpo HTTP a Oracle

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [`orders.controller.ts`](../apps/api/src/modules/orders/http/orders.controller.ts) y [`order-http.ts`](../apps/api/src/modules/orders/http/order-http.ts) | La guarda exige sesión; el adaptador lee el cuerpo y traduce los errores de validación a `400`. El alta devuelve `201`; el detalle, `200` o `404` si el ID no existe. |
| [`order-draft.ts`](../apps/api/src/modules/orders/domain/order-draft.ts) | Normaliza espacios y contactos vacíos. Exige nombre, al menos un contacto, canal y una prenda; valida fechas, descripciones y cantidades enteras positivas sin depender del formulario. |
| [`create-order.use-case.ts`](../apps/api/src/modules/orders/application/create-order.use-case.ts) y [`get-order.use-case.ts`](../apps/api/src/modules/orders/application/get-order.use-case.ts) | El primero valida, genera el UUID y delega el guardado. El segundo busca por ID. Ambos dependen del puerto [`OrderRepository`](../apps/api/src/modules/orders/domain/order.ts), no de Nest ni de Oracle. [`orders.module.ts`](../apps/api/src/modules/orders/orders.module.ts) une los casos de uso y el adaptador. |
| [`oracle-order.repository.ts`](../apps/api/src/modules/orders/infrastructure/oracle-order.repository.ts), `create` y `readOrder` | Inserta cabecera y líneas con parámetros, relee el pedido en la misma conexión y devuelve las prendas por posición. `findById` reutiliza la misma lectura. |
| [`oracle-database.ts`](../apps/api/src/infrastructure/database/oracle-database.ts), `withConnection` y `withTransaction` | Obtiene una conexión del pool, ejecuta el trabajo y hace `commit` solo si todo sale bien. Ante un fallo, intenta `rollback` y devuelve el error original; la conexión se libera en `finally`. |

**Por qué no usar `execute` para cada inserción.** Ese método confirma cada operación por separado. Si falla la segunda prenda, la cabecera y la primera ya estarían guardadas. Con una transacción se guardan todas o ninguna.

**Verificación.** En Oracle 21c XE se comprobó que los cuerpos inválidos no agregan filas, un fallo forzado en la segunda línea no deja un pedido parcial y el detalle conserva los mismos datos tras reiniciar la API.

---

# Paso 5 — Alta y detalle en la web

**Objetivo.** Registrar un pedido desde el panel y abrir su detalle al guardarlo. Si falla el guardado, conservar el borrador.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [Página `pedidos/nuevo`](../apps/web/src/app/operacion/%28panel%29/pedidos/nuevo/page.tsx) y [`order-form.tsx`](../apps/web/src/features/orders/order-form.tsx) | Muestra el formulario protegido con los cinco canales y líneas que se pueden añadir o quitar. Los campos se mantienen en estado local; por eso un error del servidor no borra lo escrito. |
| [`actions.ts`](../apps/web/src/features/orders/actions.ts), `createOrderAction` | Lee los campos y las prendas desde el formulario. Devuelve mensajes de error en lugar de navegar si falla la API; redirige al detalle únicamente si el alta se guardó. |
| [`api.ts`](../apps/web/src/features/orders/api.ts) y [`session.ts`](../apps/web/src/features/auth/session.ts) | El servidor web toma la cookie y la reenvía a la API sin exponer el token a JavaScript del navegador. Los pedidos se solicitan con `no-store` y la API también exige una sesión válida. |
| [Página `pedidos/[orderId]`](../apps/web/src/app/operacion/%28panel%29/pedidos/%5BorderId%5D/page.tsx) y [`order-detail.tsx`](../apps/web/src/features/orders/order-detail.tsx) | El servidor busca por ID y distingue pedido inexistente, sesión inválida y fallo de consulta. El detalle muestra las prendas en orden y distingue «Sin fecha solicitada» de «Fecha solicitada (no confirmada)» sin reinterpretar el día como una hora. |

La pantalla adapta la [guía visual](../apps/web/references/guia-visual.md) al panel: titulares en Bodoni Moda, texto operativo en Montserrat, acciones en vino y superficies claras. No reproduce un diseño fijo del manual.

**Verificación.** En navegador se creó un pedido ficticio de WhatsApp con dos prendas y se abrió el mismo detalle tras recargar. También se probó la captura a 360 px, el foco con teclado y que un fallo real de Oracle conserva los datos del formulario.

---

# Paso 6 — Lista de pedidos recientes

**Objetivo.** Mostrar los pedidos más recientes primero, permitir abrir su detalle y no exponer contactos en el listado.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [`list-recent-orders.use-case.ts`](../apps/api/src/modules/orders/application/list-recent-orders.use-case.ts) | Fija el máximo en 50 y delega la consulta al repositorio. |
| [`oracle-order.repository.ts`](../apps/api/src/modules/orders/infrastructure/oracle-order.repository.ts), `listRecent` | Selecciona solo `id`, nombre, canal y fecha de registro. Ordena por `created_at DESC, id DESC`: el ID resuelve empates de forma estable. |
| [`orders.controller.ts`](../apps/api/src/modules/orders/http/orders.controller.ts), `list`, y [`order-http.ts`](../apps/api/src/modules/orders/http/order-http.ts), `toOrderSummaryResponse` | `GET /orders` requiere sesión, responde con `no-store` y construye el resumen campo por campo. Teléfono y correo no se consultan ni se serializan para esta ruta. |
| [Página `pedidos`](../apps/web/src/app/operacion/%28panel%29/pedidos/page.tsx) | Muestra **Nuevo pedido**, una espera con `Suspense`, un aviso cuando no hay pedidos o un error con reintento. `/operacion` redirige a esta lista. |
| [`recent-orders.tsx`](../apps/web/src/features/orders/recent-orders.tsx) | Cada fila enlaza al detalle por ID. Muestra nombre, canal y fecha de registro en hora de Colombia. El contacto solo se consulta al abrir el detalle. |

**Verificación.** Se confirmó el orden y el desempate contra Oracle, y el navegador a 360 px mostró el alta al volver a la lista. Se comprobaron la ausencia de contactos, la espera, la lista vacía, el error con reintento y el bloqueo tras cerrar sesión. La API pasó 29 pruebas y la web pasó lint y build con Node 24.

---

# Paso 7 — Edición con control de versión en la API

**Objetivo.** Corregir un pedido y sus prendas sin que un guardado desactualizado sobrescriba cambios de otra persona. La interfaz no cambia en este paso.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [`orders.controller.ts`](../apps/api/src/modules/orders/http/orders.controller.ts), `update` | `PUT /orders/:id` exige sesión y recibe los mismos campos del alta más `version`. Usa el ID de la ruta. Devuelve el pedido actualizado (`200`) o distingue datos inválidos (`400`), inexistencia (`404`) y conflicto de versión (`409`). |
| [`update-order.use-case.ts`](../apps/api/src/modules/orders/application/update-order.use-case.ts) | Rechaza versiones que no sean enteros positivos y reutiliza la validación del alta. Solo entonces llama al puerto del repositorio. |
| [`oracle-order.repository.ts`](../apps/api/src/modules/orders/infrastructure/oracle-order.repository.ts), `update` | El `UPDATE` compara `id` y `version` en la misma sentencia que incrementa la versión. Si no afecta la fila, consulta si existe para distinguir conflicto de inexistencia, sin tocar las prendas. |
| El mismo repositorio, `insertItems` y `readSavedOrder` | Solo después de ganar la comparación reemplaza las prendas y relee el resultado. Cabecera, versión y prendas se confirman juntas; si una nueva prenda falla, el `rollback` conserva todo lo anterior. |
| El mismo repositorio, `readOrder` | Lee cabecera y prendas con un solo `JOIN`: una lectura no puede combinar la cabecera anterior con las prendas posteriores a una edición concurrente. |

**Por qué no consultar la versión y luego guardar sin condición.** Dos solicitudes podrían leer la misma versión antes de que alguna escribiera. Al incluir la versión en el `WHERE` del `UPDATE`, Oracle serializa las escrituras sobre esa fila: tras el primer `commit`, la segunda solicitud ya no coincide. No se requiere una migración nueva: la columna `version` existe desde el paso 4.

**Verificación.** Se enviaron dos escrituras solapadas con la versión `1` desde sesiones distintas. Solo una devolvió `200`; la otra devolvió `409`. HTTP y SQL confirmaron la versión `2` con todas las prendas del ganador y el mismo ID y `createdAt`. Se forzó además un fallo en la segunda prenda de otra edición: quedaron intactos la cabecera, la versión y las prendas anteriores, y un reintento con esa misma versión funcionó. Las 32 pruebas y la compilación de la API pasaron.

---

# Paso 8 — Corrección de pedidos desde el panel

**Objetivo.** Editar un pedido desde su detalle. Ante un conflicto, dejar que la persona compare la versión vigente con sus cambios antes de decidir qué conservar.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [Detalle del pedido](../apps/web/src/app/operacion/%28panel%29/pedidos/%5BorderId%5D/page.tsx) y [página de edición](../apps/web/src/app/operacion/%28panel%29/pedidos/%5BorderId%5D/editar/page.tsx) | El detalle enlaza a **Editar pedido**. La página protegida consulta la versión actual, rellena el formulario y vincula el ID a la Server Action. |
| [`order-form.tsx`](../apps/web/src/features/orders/order-form.tsx) | Alta y edición comparten los mismos campos y prendas dinámicas. Al editar, el formulario envía la versión que cargó; sus campos controlados conservan el borrador si falla el guardado. |
| [`actions.ts`](../apps/web/src/features/orders/actions.ts) y [`api.ts`](../apps/web/src/features/orders/api.ts) | La Server Action reutiliza el parseo del alta y envía `PUT /orders/:id` con la cookie y la versión. Si la API responde `409`, lo convierte en un estado de conflicto sin navegar. Si el guardado funciona, vuelve al detalle actualizado. |
| [`order-conflict.tsx`](../apps/web/src/features/orders/order-conflict.tsx) | **Cargar versión actual** consulta Oracle a través de la API y muestra una vista previa por separado. El borrador no cambia hasta pulsar **Reemplazar mi borrador con esta versión**. En ese momento se cargan juntos los datos vigentes y su versión. |

**Por qué no reenviar el borrador con la última versión automáticamente.** Hacerlo permitiría sobrescribir los cambios que provocaron el `409`. El formulario bloquea otro guardado de la versión antigua y pide una decisión explícita antes de sustituir el borrador.

**Verificación.** En dos sesiones de navegador a 360 px, una edición guardó y la otra conservó sus campos y prendas al recibir el conflicto. Se comprobó que la vista previa no modificó el borrador, que solo la confirmación cargó la versión vigente y que el reintento abrió el mismo detalle actualizado. Un error de validación y un fallo real de Oracle en la segunda prenda tampoco borraron el formulario ni produjeron un guardado parcial. Tras cerrar sesión, la edición redirigió al acceso y la portada siguió pública. Lint y build pasaron con Node 24.

---

# Spec 02, paso 1 — Base de marca

**Objetivo.** Dejar disponibles los recursos oficiales de la marca y las reglas visuales compartidas antes de componer la portada.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [`public/brand/`](../apps/web/public/brand/) | Copias de los SVG oficiales en variante rosa sobre vino. Solo se recortó el `viewBox` al área visible: el arte, los colores y las proporciones no cambian. Así el lienzo de 1000 × 1000 no obliga a mostrar una marca diminuta. |
| [`brand-mark.tsx`](../apps/web/src/features/brand/brand-mark.tsx) | Centraliza las tres variantes y sus dimensiones. Conserva el texto alternativo de la marca y carga con prioridad el imagotipo de la portada. |
| [`ornaments.tsx`](../apps/web/src/features/brand/ornaments.tsx) | Flor de trazo fino dibujada para el sitio, con `currentColor` para heredar el color de cada sección. La decisión evita inventar fotografías y mantiene el motivo de la página 12 como línea. |
| [`globals.css`](../apps/web/src/app/globals.css) | Añade foco visible por defecto, selección con rosa y vino, y desplazamiento suave que se desactiva con `prefers-reduced-motion`. La paleta y las fuentes ya estaban definidas. |
| [`global-error.tsx`](../apps/web/src/app/global-error.tsx) | Página de error de toda la aplicación con la identidad de la marca. Next no aplica los estilos globales a este documento, así que usa estilos en línea. |

**Tamaños.** El recorte deja el imagotipo en 744 × 612 y la marca visible ocupa el 83,8 % del ancho: a 560 px de render la marca mide unos 469 px, por encima del mínimo de 413 × 316. El monograma recortado mide 624 × 527 y su marca el 80,8 %: a 312 px de ancho (360 px menos márgenes) la marca queda en unos 252 px, sobre el mínimo de 236 × 190. Por eso la portada usa el imagotipo en escritorio y el monograma en móvil; en cabeceras estrechas se usa el nombre como texto.

**Verificación.** `npm run lint` y `npm run build` pasan con Node 24. El build debe ejecutarse desde la ruta canónica en mayúsculas (`.../OpenCode/.../PROJECTS/...`): desde la variante en minúsculas, Turbopack carga dos copias de React y falla el prerender con `Cannot read properties of null (reading 'useContext')`.

---

# Spec 02, paso 2 — Portada editorial

**Objetivo.** Sustituir la portada inicial por la presentación pública de la marca: apertura de la página 1, composición editorial de la página 14, adornos de la página 12 y contacto de la página 4.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [`page.tsx`](../apps/web/src/app/page.tsx) | Compone cabecera, apertura, bloque editorial, contacto y pie. Define el título y la descripción públicos; la página es estática y no consulta la API. |
| [`site-header.tsx`](../apps/web/src/features/brand/site-header.tsx) | Cabecera rosa con el nombre como texto, porque el logotipo no cabe con su área de seguridad. Reutiliza enlaces por ancla (`#inicio`, `#contacto`) para que sirva también en Nosotros. |
| Apertura de marca (`landing-hero.tsx` en el paso 2) | Imagotipo rosa sobre vino centrado en escritorio y monograma en móvil. Son dos imágenes con visibilidad por quiebre: cada una cumple su mínimo y solo se precarga la de escritorio. La mejora editorial conserva esta apertura como primera escena de [`landing-carousel.tsx`](../apps/web/src/features/brand/landing-carousel.tsx). |
| [`landing-intro.tsx`](../apps/web/src/features/brand/landing-intro.tsx) | Titular «Viste la mujer que eres» en Bodoni a siete columnas y el texto de confección a cinco, desplazado y con filete. Las flores de trazo quedan detrás y recortadas por el contenedor. |
| [`contact-block.tsx`](../apps/web/src/features/brand/contact-block.tsx) y [`social-icons.tsx`](../apps/web/src/features/brand/social-icons.tsx) | Bloque vino con iconos circulares rosa y etiquetas visibles. WhatsApp abre `wa.me/573133287473` e Instagram `@Margretayala`; no hay Facebook ni controles sin destino. |
| [`site-footer.tsx`](../apps/web/src/features/brand/site-footer.tsx) | Cierra con el nombre y un enlace real al acceso del equipo. |

**Por qué se cambió la variante de los SVG.** El paso 1 copió las variantes `-02`, que traen el monograma vino sobre lienzo rosa. La apertura exige el original rosa sobre vino (`-01`): se intercambiaron solo los rellenos de los tres archivos, sin redibujar el arte, y se mantuvo el `viewBox` recortado. `BrandMark` pasó de `priority` —desaprobado en Next 16— a `preload`, que conserva la precarga del imagotipo.

**Verificación.** Con el build de producción a 1440 px, el imagotipo se renderiza a 544 px de ancho y el documento no tiene desplazamiento horizontal (`scrollWidth` igual a `clientWidth`). A 360 px se usa el monograma a 297 px, unos 240 px de marca visible, por encima del mínimo. Se comprobó que los dos destinos de contacto son los acordados y que las secciones conservan el orden del DOM para teclado. Lint y build pasan con Node 24.

---

# Spec 02, paso 3 — Nosotros

**Objetivo.** Publicar la página Nosotros con la misión, la visión y los cuatro valores de la página 4, enlazada desde la navegación pública.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [`nosotros/page.tsx`](../apps/web/src/app/nosotros/page.tsx) | Página estática con su propio título y descripción. Encadena presentación, misión y visión, valores y contacto; solo comparte componentes de marca. |
| [`site-header.tsx`](../apps/web/src/features/brand/site-header.tsx) | Añade **Nosotros** y recibe `current` para marcar la sección con `aria-current="page"` y un filete, sin depender del color. En móvil la navegación baja a una segunda línea para no apretar el nombre. |
| [`curve-divider.tsx`](../apps/web/src/features/brand/curve-divider.tsx) | Curva de la página 4 entre el bloque rosa y el vino. Es un SVG decorativo con `preserveAspectRatio="none"`: no altera el flujo ni añade desplazamiento horizontal. |

**Contenido.** Misión y visión se transcriben del manual tal como están en la guía visual; los cuatro valores son los oficiales y su frase de apoyo es redacción propia del proyecto. Se presentan como texto: no hay capturas del PDF ni párrafos inventados sobre la marca.

**Contraste de bloques.** Rosa para la presentación, vino para misión y visión, crema para los valores y vino otra vez en el contacto. La curva de la página 4 separa el rosa del vino; el paso de crema a contacto retoma el vino con un borde recto. Las flores decorativas quedan en los bordes, con `pointer-events-none` y opacidad baja.

**Verificación.** A 1440 y 360 px no hay desplazamiento horizontal y la cabecera mantiene el nombre, la navegación y el enlace activo. Con teclado se llega a **Nosotros** desde la portada; desde la página, **Contacto** vuelve a la portada y desplaza al bloque de contacto. `npm run lint` y `npm run build` pasan con Node 24 y `/nosotros` se genera como página estática.

---

# Spec 02, paso 4 — Acceso y navegación del panel

**Objetivo.** Dar al acceso y a la cabecera protegida la misma identidad del sitio público sin tocar las guardas, los mensajes ni el contrato de sesión de la spec 01. El panel sigue siendo sobrio: la marca acompaña, no compite con los datos.

| Archivo o bloque | Qué hace y por qué |
| --- | --- |
| [`operacion/acceso/page.tsx`](../apps/web/src/app/operacion/acceso/page.tsx) | Divide la pantalla en dos zonas: vino con el nombre, el lema y la vuelta al sitio; crema con el formulario. Conserva la redirección a `/operacion` cuando ya hay sesión y no usa adornos detrás de campos. |
| [`login-form.tsx`](../apps/web/src/features/auth/login-form.tsx) | Mantiene `useActionState` y los mensajes; añade etiquetas persistentes, error con `role="alert"`, `aria-invalid` y `aria-describedby`, correo sin autocorrección y un estado pendiente claro en el botón. |
| [`(panel)/layout.tsx`](../apps/web/src/app/operacion/(panel)/layout.tsx) | Cabecera fija con el nombre como texto (el logotipo no cabe con su área de seguridad), etiqueta **Panel**, navegación con `aria-current="page"` y filete, correo truncado, cierre de sesión y contenedor compartido de 5xl. En móvil el cierre baja a una segunda línea alineada a la derecha. |
| [`globals.css`](../apps/web/src/app/globals.css) | El foco por defecto pasa a `@layer base` para que las utilidades `focus-visible:outline-*` de cada control puedan fijar un color con contraste. Antes, la regla sin capa imponía `currentColor` y el botón vino dejaba un contorno blanco sobre crema. |

**Qué no cambia.** Las Server Actions, la cookie HTTP-only, la validación contra la API, las rutas de pedidos y el cierre de sesión revocan igual que antes. No se añaden patrones, fotos ni controles sin destino.

**Verificación.** Con un correo inexistente, el formulario conserva el correo y muestra «Correo o contraseña incorrectos.» junto a los campos marcados como inválidos. Con una cuenta ficticia se inicia sesión, se abre `/operacion/pedidos`, se comprueba la cabecera y se cierra sesión; después, `/operacion/pedidos` vuelve a redirigir al acceso. A 1440 y 360 px `scrollWidth` coincide con `clientWidth` y el correo se oculta solo en móvil. Recorriendo con Tab, enlaces, campos y botones muestran un contorno de 2 px; el botón vino usa vino para el foco. Lint y build pasan con Node 24.

---

# Spec 02, paso 5 — Vistas de pedidos

- `order-page-heading.tsx` y `styles.ts` comparten la jerarquía, las superficies y los controles entre listado, alta, detalle, edición y pedido no encontrado.
- `recent-orders.tsx` conserva una fila enlazable por pedido. En escritorio alinea cliente, canal y registro bajo una cabecera; en móvil los apila. El listado sigue sin incluir teléfono ni correo.
- `order-feedback.tsx` distingue carga, vacío y error con texto. El listado conserva el reintento y el indicador de carga solo gira si no se solicita movimiento reducido.
- `order-detail.tsx`, `order-form.tsx` y `order-conflict.tsx` comparten la presentación de datos y prendas. La ayuda de contacto queda asociada a ambos campos; el error se añade sin ocultarla. Consultar la versión actual muestra una vista previa y solo el botón de reemplazo explícito modifica el borrador.

**Verificación.** Lint y build pasan con Node 24. En navegador, con una API simulada y datos ficticios, se comprobó el acceso, carga/error/reintento/vacío, validación, alta con dos prendas, listado sin datos de contacto, detalle, foco de teclado, edición en dos pestañas, recuperación del borrador, pedido no encontrado y cierre de sesión. Se revisó el desbordamiento a 360 y 1440 px y se tomaron capturas de las vistas públicas, acceso y pedidos. Esta verificación no escribe en Oracle.

---

# Spec 03, paso 1 — Persistencia de la confirmación y los anticipos

- La [migración 004](../apps/api/migrations/004_order_confirmation_and_advances.sql) añade `orders.confirmed_date` como texto ISO sin hora. No actualiza `requested_date` ni rellena la columna nueva, así que los pedidos existentes empiezan sin confirmación.
- `order_advances` vincula cada pago con su pedido y cada anulación con una cuenta interna. La restricción de anulación exige que la fecha, la cuenta y el motivo se guarden juntos. El total recibido no se almacena: se obtiene sumando los anticipos activos.
- **Verificación.** `npm run migrate` compiló la API y confirmó que la migración ya estaba registrada. Una consulta de solo lectura encontró un pedido anterior con fecha solicitada, sin confirmación y con `0 COP` de anticipos activos. Pasaron las 32 pruebas de la API. La exposición de los campos en la API y el panel queda para pasos posteriores.

# Spec 03, paso 2 — Confirmación de fecha en la API

- [`set-confirmed-date.use-case.ts`](../apps/api/src/modules/orders/application/set-confirmed-date.use-case.ts) exige una versión válida y una fecha real desde hoy en Bogotá, o `null` para retirar la confirmación. La regla se aplica al guardar, no al leer fechas ya confirmadas.
- [`oracle-order.repository.ts`](../apps/api/src/modules/orders/infrastructure/oracle-order.repository.ts) actualiza solo la confirmación, la versión y `updatedAt`. La condición `WHERE id = :id AND version = :version` evita que la confirmación y la edición general se sobrescriban.
- `PATCH /orders/:id/confirmed-date` reutiliza la guardia de sesión y devuelve `409` cuando la versión quedó obsoleta. `confirmedDate` se devuelve en el listado y el detalle; la proyección del listado no incorpora contactos ni importes.
- **Verificación.** Compilación y 43 pruebas aprobadas. Una prueba HTTP contra Oracle local, con datos ficticios retirados al terminar, cubrió validación, acceso sin sesión, concurrencia, consulta y retiro de la fecha sin modificar la solicitada.

# Spec 03, paso 3 — Consulta y registro de anticipos en la API

- [`record-order-advance.use-case.ts`](../apps/api/src/modules/orders/application/record-order-advance.use-case.ts) valida monto, medio y fecha efectiva con el mismo calendario de Bogotá que la confirmación. Genera el identificador en la API y solo guarda si el pedido existe.
- [`oracle-order-advance.repository.ts`](../apps/api/src/modules/orders/infrastructure/oracle-order-advance.repository.ts) registra el pago en una transacción sin actualizar el pedido. La consulta distingue un pedido inexistente de un historial vacío y ordena por fecha efectiva, fecha de registro e identificador descendentes.
- [`list-order-advances.use-case.ts`](../apps/api/src/modules/orders/application/list-order-advances.use-case.ts) suma los pagos activos sin eliminar del historial los anulados. Las rutas de anticipos requieren sesión y no incorporan importes al listado de pedidos.
- **Verificación.** Build y 58 pruebas aprobadas. Una prueba HTTP con Oracle y datos ficticios comprobó permisos, los cuatro medios, entradas inválidas, orden por fecha efectiva, suma de `150 000 COP` y que el pedido mantuvo su versión e información.

# Spec 03, paso 4 — Anulación de anticipos en la API

- [`void-order-advance.use-case.ts`](../apps/api/src/modules/orders/application/void-order-advance.use-case.ts) recorta el motivo, rechaza uno vacío y valida el límite de la columna de Oracle. El controlador toma la cuenta de la sesión, no del cuerpo enviado.
- El repositorio escribe `voided_at`, `voided_by_staff_id` y `void_reason` en un solo `UPDATE` condicionado al pedido y al estado activo. No cambia los datos originales del pago. Un anticipo inexistente o de otro pedido devuelve `404`; uno ya anulado devuelve `409`.
- **Verificación.** El build y las 65 pruebas pasan. Con Oracle y datos ficticios, dos anulaciones simultáneas produjeron un único cambio: el total bajó de `150 000 COP` a `100 000 COP`. El anticipo mantuvo sus datos y posición, la cuenta registrada fue la de la sesión y la auditoría se conservó tras reiniciar la API.

# Spec 03, paso 5 — Confirmación de entrega en la web

- [`order-confirmation.tsx`](../apps/web/src/features/orders/order-confirmation.tsx) separa las fechas publicadas del borrador. El campo empieza vacío si no existe confirmación y el retiro requiere una acción explícita.
- [`order-confirmation-actions.ts`](../apps/web/src/features/orders/order-confirmation-actions.ts) usa el servidor web para llamar a la API con la versión consultada. Tras un `409`, **Consultar versión actual** solo lee y muestra las dos fechas actuales. El editor conserva su estado hasta que un guardado explícito tiene éxito.
- [`recent-orders.tsx`](../apps/web/src/features/orders/recent-orders.tsx) muestra la fecha de entrega confirmada o **Sin confirmar**, sin cambiar el orden del listado ni añadir contactos o importes.
- **Verificación.** Lint y build con Node 24. En navegador a 360 px y con API simulada se verificaron acceso, foco de teclado, etiquetas visibles, validación, confirmación y retiro. Dos pestañas demostraron que consultar tras un conflicto conserva el borrador y no escribe en la API.

# Spec 03, paso 6 — Anticipos en el detalle web

- [`order-advances.tsx`](../apps/web/src/features/orders/order-advances.tsx) consulta el historial a través del servidor web y lo muestra solo en el detalle protegido. No vuelve a calcular el total ni reordena el historial. Cuando un pago se anula, muestra motivo, identificador de la cuenta interna y fecha en hora de Bogotá.
- [`order-advance-forms.tsx`](../apps/web/src/features/orders/order-advance-forms.tsx) separa el registro de la anulación. Si falla el guardado, la acción devuelve los valores ingresados para conservar el formulario. En caso de éxito, se actualizan el historial y el total desde la API.
- **Verificación.** Lint y build web con Node 24; build y 65 pruebas API. En navegador a 360 px, con datos ficticios y Oracle real, se comprobó el acceso, la validación sin perder el borrador, el orden efectivo, la anulación sin borrar el registro y la persistencia tras reiniciar la API. El total pasó de `150 000 COP` a `100 000 COP`; un segundo intento de anular devolvió un conflicto sin cambiarlo.

# Spec 04, paso 1 — Solicitud pública y revisión interna

- [`quote-request-form.tsx`](../apps/web/src/features/quote-requests/quote-request-form.tsx) pide WhatsApp, descripción y preferencia de medidas. Si el cliente elige compartirlas, puede completar uno, varios o ninguno de los campos de busto, cintura y cadera en cm. La acción pasa los datos a la API desde el servidor web; ante un error el formulario conserva el borrador.
- [`quote-request-draft.ts`](../apps/api/src/modules/quote-requests/domain/quote-request-draft.ts) valida el contacto y la descripción, normaliza el número al formato internacional y acepta medidas decimales opcionales. Si se pide ayuda, no se guardan medidas. La [migración 005](../apps/api/migrations/005_quote_requests.sql) agrega una tabla separada, sin modificar los pedidos.
- [`quote-requests.controller.ts`](../apps/api/src/modules/quote-requests/http/quote-requests.controller.ts) admite el alta sin sesión y solo devuelve confirmación de recepción. Las consultas requieren sesión interna y no se guardan en caché. El listado no devuelve WhatsApp ni medidas; el detalle los muestra y distingue las medidas declaradas de las verificadas.
- **Verificación.** Migración 005 aplicada en Oracle local, 77 pruebas de API, build de API y lint y build de web. Las pruebas HTTP con Oracle cubrieron pedir ayuda, enviar sin medidas o con una sola, validar entradas y proteger las consultas. En navegador a 360 px se comprobó el envío sin cuenta, la conservación del formulario ante un error y la revisión en el panel con sesión.

# Spec 04, paso 2 — Fichas internas y preparación de cotizaciones

- La [migración 006](../apps/api/migrations/006_customers_and_quote_drafts.sql) agrega fichas con WhatsApp único y una referencia opcional en los pedidos. No cambia los datos de contacto ya registrados. El equipo busca y confirma una ficha con [`customer-picker.tsx`](../apps/web/src/features/customers/customer-picker.tsx); una solicitud pública nunca crea fichas.
- [`quote.ts`](../apps/api/src/modules/quotes/domain/quote.ts) valida el precio manual en COP enteros y la vigencia desde hoy en Bogotá. Distingue ausencia de medidas, valores anotados en el borrador y copia de valores verificados.
- [`oracle-quote.repository.ts`](../apps/api/src/modules/quotes/infrastructure/oracle-quote.repository.ts) comprueba la identidad de la ficha y las asociaciones de solicitud y pedido, y guarda la copia de medidas como parte del borrador. El borrador y una eventual ficha nueva se guardan en una sola transacción. La preparación no publica ni envía la cotización.
- **Verificación.** Migración aplicada en Oracle local; 89 pruebas API, builds y lint en verde. Las pruebas HTTP comprobaron el alta explícita, pedidos con o sin ficha, conflictos entre fichas, copia independiente y anticipos intactos. En navegador a 360 px se verificaron el alta de ficha desde un borrador, la búsqueda, la edición y la copia de medidas en un segundo borrador.

# Spec 04, paso 3 — Publicación y enlace privado

- [`oracle-quote-publication.repository.ts`](../apps/api/src/modules/quotes/infrastructure/oracle-quote-publication.repository.ts) guarda una copia de la versión bajo el control de concurrencia del borrador. Publicar dos veces la misma revisión devuelve la misma versión. Editar no cambia el enlace anterior hasta publicar de nuevo.
- [`quote-link-token.ts`](../apps/api/src/modules/quotes/infrastructure/quote-link-token.ts) firma el identificador de la publicación con una clave de servidor persistente. La API no almacena el enlace completo ni devuelve contacto o medidas en la consulta pública. Las versiones vencidas o reemplazadas no muestran el contenido de la cotización.
- [`publication-controls.tsx`](../apps/web/src/features/quotes/publication-controls.tsx) prepara el enlace y el mensaje, pero enviar en WhatsApp y marcarlo en el panel son acciones del equipo. En localhost se puede consultar y copiar el enlace, no abrir WhatsApp. El menú público **Cotizar** y el enlace privado no requieren inicio de sesión.
- **Verificación.** Migración 007 aplicada, 92 pruebas de API y builds y lint en verde. HTTP con Oracle verificó publicación concurrente, privacidad, vencimiento, reemplazo y registro manual. En navegador a 360 px se verificaron el menú público, el cambio de versión y la consulta del enlace sin iniciar sesión. No se enviaron mensajes reales.

# Spec 04, paso 4 — Aceptación sin cuenta

- [`acceptance-form.tsx`](../apps/web/src/features/quotes/acceptance-form.tsx) envía la confirmación solo al pulsar **Aceptar cotización**. El enlace permite consultar la cotización o su aceptación registrada sin entrar al panel y sin mostrar el identificador del pedido.
- [`oracle-quote-publication.repository.ts`](../apps/api/src/modules/quotes/infrastructure/oracle-quote-publication.repository.ts) toma el mismo bloqueo por cotización que la publicación, comprueba que el enlace siga vigente y registra una única aceptación. Si falta un pedido, escribe el pedido y la aceptación en la misma transacción. Si ya existe, conserva sus datos y registra la vinculación. Los anticipos y la entrega quedan intactos.
- **Verificación.** Migración 008 aplicada, 95 pruebas de API, builds y lint en verde. En Oracle se probaron cinco aceptaciones simultáneas, el pedido existente, enlaces vencidos y reemplazados y la conservación de adelantos y fechas. En navegador a 360 px se verificaron la aceptación sin sesión, la confirmación al recargar y la consulta del pedido en el panel.

# Revisión de la clienta — cabecera, lenguaje y medidas

- [`site-header.tsx`](../apps/web/src/features/brand/site-header.tsx) centra el nombre en pantallas pequeñas y separa la navegación con más aire vertical. En escritorio conserva el nombre a la izquierda y el menú en la misma línea.
- El copy público ya no presenta la marca como confección exclusivamente femenina. [`landing-intro.tsx`](../apps/web/src/features/brand/landing-intro.tsx), [`nosotros/page.tsx`](../apps/web/src/app/nosotros/page.tsx), el pie y los metadatos hablan de prendas para mujer y hombre, sin cambiar el nombre ni los colores de marca.
- [`quote-request-form.tsx`](../apps/web/src/features/quote-requests/quote-request-form.tsx) pide el tipo de prenda antes de las medidas. [`types.ts`](../apps/web/src/features/quote-requests/types.ts) decide los campos: prenda superior pide pecho y cintura; pantalón, falda o short pide cintura y cadera; vestido u otra prenda pide las tres. Un pantalón ya no muestra contorno de pecho.
- [`quote-request-draft.ts`](../apps/api/src/modules/quote-requests/domain/quote-request-draft.ts) valida el tipo y descarta las medidas que no aplican, aunque un cliente antiguo las envíe. Las migraciones `014` (Oracle) y `005` (PostgreSQL) agregan la columna nullable, así que las solicitudes anteriores siguen funcionando y el panel las muestra con las tres medidas.
- La aceptación guarda el correo del cliente en `quote_acceptances.invitation_email` (migraciones `013` y `003`). Es opcional y la web explica sus beneficios. Al aceptar, el mismo enlace privado ofrece crear la cuenta con ese correo y una contraseña: [`createAcceptanceAccount`](../apps/api/src/modules/customer-access/customer-access.service.ts) valida que el correo coincida con el compartido, que no pertenezca a otra ficha y crea la sesión. El cliente entra a **Mis pedidos** de inmediato, sin códigos ni correo saliente.
- [`customer-access.service.ts`](../apps/api/src/modules/customer-access/customer-access.service.ts) conserva la invitación y la recuperación con código para cuando haya un remitente autorizado. El panel confirma que el correo corresponde al titular; si el envío no está configurado, `deliveryReady` prepara el enlace y advierte que la activación todavía no se puede completar.
- **Verificación.** 126 pruebas de API, `tsc` y `eslint` en verde; la creación de cuenta desde la aceptación se cubre con PostgreSQL aislado (alta, ingreso, cuenta existente, correo ya usado y correo distinto al compartido). Las migraciones `003`–`005` se aplicaron en Neon y `013`–`014` en Oracle local. El build de la web se valida con Node 24: en esta máquina Node 26 reproduce el fallo conocido de `useContext` al prerenderizar.
