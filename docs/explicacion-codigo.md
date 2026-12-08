# Margret Ayala: el código explicado línea por línea

Versión de lectura del proyecto real. La spec es el contrato; este documento es la traducción a código.

La spec de pedidos manuales define **qué** se construye y **por qué**. Este documento explica **cómo está escrito**: cada archivo, en el orden en que se construye un software, con el código completo numerado y una lectura por rangos.

## Cómo leer este documento

- El orden de las secciones **no** es el orden de las carpetas. Es el orden de construcción: configuración, entrada, módulos, infraestructura local y verificación.
- Cada archivo trae tres cosas: **propósito**, **código completo numerado** y una tabla de **lectura línea por línea**.
- Los identificadores están en inglés; los textos de interfaz y los mensajes, en español.
- Las líneas se numeran desde 1 y coinciden con el archivo real. Si editas el archivo, los números pueden moverse: guíate por el código mostrado.
- Cuando un archivo lo genera una herramienta (`package-lock.json`), se explica qué es y por qué no se edita a mano.

## Estado de la spec 01

| Paso | Qué construye | Estado |
| --- | --- | --- |
| 1 | Base ejecutable: API, salud, Compose y entorno | **Este documento** |
| 2 | Cuentas y sesiones | Pendiente |
| 3 | Acceso web y protección del panel | Pendiente |
| 4 | Registro persistente en Oracle | Pendiente |
| 5 | Alta y detalle en la web | Pendiente |
| 6 | Lista de pedidos | Pendiente |
| 7 | Edición con control de versión | Pendiente |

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
   8:     "start": "node dist/main.js"
   9:   },
  10:   "dependencies": {
  11:     "@nestjs/common": "12.6.3",
  12:     "@nestjs/core": "12.6.3",
  13:     "@nestjs/platform-express": "12.6.3",
  14:     "reflect-metadata": "0.2.2",
  15:     "rxjs": "7.8.2"
  16:   },
  17:   "devDependencies": {
  18:     "@nestjs/cli": "12.0.15",
  19:     "@types/node": "^26.6.11",
  20:     "typescript": "~6.0.2"
  21:   }
  22: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–4 | Identidad del paquete: nombre `api`, versión inicial y `private` para que nunca se publique por accidente en un registro público. |
| 5–9 | Scripts. `dev` arranca Nest con recarga en caliente; `build` compila con el CLI de Nest; `start` ejecuta el resultado compilado directamente con Node. |
| 10–16 | Dependencias de ejecución: el núcleo de Nest (`core`), los decoradores y utilidades (`common`), el adaptador HTTP sobre Express (`platform-express`), `reflect-metadata` para que funcionen los decoradores y `rxjs` como dependencia de Nest. |
| 17–21 | Dependencias de desarrollo: el CLI de Nest, los tipos de Node y TypeScript. La tilde en `~6.0.2` permite parches de esa misma menor, no saltar de versión. |
| 22 | Cierre del JSON. |

**Por qué las versiones son exactas.** En `dependencies` no hay `^`: la API guarda las versiones fijas y el archivo de bloqueo las reproduce igual en cualquier máquina. Así una instalación futura no cambia el comportamiento sin una decisión explícita.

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
   3:   "exclude": ["node_modules", "dist", "test", "**/*.spec.ts"]
   4: }
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 2 | Hereda todas las reglas de `tsconfig.json`: no duplica configuración. |
| 3 | Excluye dependencias, la salida anterior, la carpeta de pruebas y cualquier archivo `*.spec.ts`. El CLI de Nest usa este archivo al compilar. |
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
   3: 
   4: async function bootstrap() {
   5:   const app = await NestFactory.create(AppModule);
   6:   app.enableCors({
   7:     origin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
   8:     credentials: true,
   9:   });
  10:   await app.listen(process.env.PORT ?? 3001);
  11: }
  12: 
  13: void bootstrap();
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–2 | Importa la fábrica de Nest y el módulo raíz. |
| 4 | `bootstrap` es asíncrona porque crear y escuchar requieren esperar. |
| 5 | Construye la aplicación a partir de `AppModule`, que a su vez registra los módulos hijos. |
| 6–9 | Habilita CORS solo para el origen de la web, leído de `WEB_ORIGIN` con `http://localhost:3000` por defecto. `credentials: true` permite enviar cookies, necesario para las sesiones del paso 2. |
| 10 | Escucha en `PORT` o, si no existe, en `3001`. La web usa `3000`: nunca deben coincidir. |
| 13 | Ejecuta el arranque. `void` marca explícitamente que no se espera el resultado en el nivel superior. |

**Por qué importa el puerto.** Si la API usara `3000`, chocaría con `next dev`. El paso fija esa separación desde el inicio para no descubrirla cuando ya haya dos procesos peleando por el mismo puerto.

## 1.7. `apps/api/src/app.module.ts`

**Propósito.** Módulo raíz: el único lugar donde se declaran los módulos que componen la API.

```ts
   1: import { Module } from "@nestjs/common";
   2: import { HealthModule } from "./modules/health/health.module.js";
   3: 
   4: @Module({
   5:   imports: [HealthModule],
   6: })
   7: export class AppModule {}
```

**Lectura línea por línea**

| Líneas | Qué hace |
| --- | --- |
| 1–2 | Importa el decorador `Module` y el módulo de salud. |
| 4–6 | Declara que `AppModule` importa `HealthModule`. En los pasos siguientes se añaden aquí los módulos de autenticación y pedidos. |
| 7 | Exporta la clase que `main.ts` construye. |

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

**Propósito.** Dejar escrito cómo se levanta la API, qué responde y cómo se levanta Oracle, sin exponer credenciales.

```markdown
   1: # Margret Design — API
   2: 
   3: API de Margret Design con NestJS. Solo la API accede a Oracle; el dominio y los casos de uso no dependen del framework ni del motor de base de datos.
   4: 
   5: ## Requisitos
   6: 
   7: - Node.js 20 o superior.
   8: - Docker con Compose para el Oracle local.
   9: 
  10: ## Puesta en marcha
  11: 
  12: Desde `apps/api`:
  13: 
  14: ```bash
  15: npm ci
  16: npm run dev
  17: ```
  18: 
  19: La API escucha en `http://localhost:3001` y responde en `GET /health` con `{"status":"ok","service":"margret-api"}`. Los puertos `3001` y `3000` no deben coincidir con el `npm run dev` de `apps/web`.
  20: 
  21: Variables de entorno opcionales:
  22: 
  23: | Variable | Valor por defecto |
  24: | --- | --- |
  25: | `PORT` | `3001` |
  26: | `WEB_ORIGIN` | `http://localhost:3000` |
  27: 
  28: ## Oracle local
  29: 
  30: Desde la raíz del repositorio:
  31: 
  32: ```bash
  33: cp .env.example .env
  34: docker compose up -d oracle
  35: docker compose ps
  36: ```
  37: 
  38: El contenedor crea el usuario de aplicación, el servicio `FREEPDB1` y el volumen `oracle-data`. La base queda disponible en `localhost:1521` cuando el estado de salud es `healthy`. Para detenerla sin borrar datos, `docker compose stop oracle`; para borrar también el volumen, `docker compose down -v`.
  39: 
  40: Las credenciales viven solo en el `.env` de la raíz y en `apps/api/.env`, ambos ignorados por Git. Nunca versionar esos archivos ni pegar secretos en la documentación.
  41: 
  42: ## Verificación
  43: 
  44: ```bash
  45: npm run build
  46: npm start
  47: curl http://localhost:3001/health
  48: ```
```

**Lectura por rangos**

| Líneas | Qué hace |
| --- | --- |
| 1–3 | Presenta la API y fija la regla de arquitectura: solo la API habla con Oracle. |
| 5–8 | Requisitos. Aquí «Docker con Compose» describe el Oracle local opcional, no una obligación si ya hay una base disponible. |
| 10–19 | Arranque en desarrollo y contrato del endpoint: puerto `3001`, ruta `/health`, respuesta exacta y separación de puertos respecto a la web. |
| 21–26 | Variables opcionales y sus valores por defecto, tomados de `main.ts`. |
| 28–40 | Oracle local: copiar el ejemplo a `.env`, levantar el servicio, comprobar estado, distinguir parar de borrar y recordar que los secretos no se versionan. |
| 42–48 | Verificación de producción: compilar, arrancar el resultado compilado y consultar la salud. |

---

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
