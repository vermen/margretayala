# Margret Design — API

API de Margret Design con NestJS. Solo la API accede a Oracle; el dominio y los casos de uso no dependen del framework ni del motor de base de datos.

## Requisitos

- Node.js 20 o superior.
- Docker con Compose para el Oracle local.

## Puesta en marcha

Desde `apps/api`:

```bash
npm ci
npm run dev
```

La API escucha en `http://localhost:3001` y responde en `GET /health` con `{"status":"ok","service":"margret-api"}`. Los puertos `3001` y `3000` no deben coincidir con el `npm run dev` de `apps/web`.

Variables de entorno opcionales:

| Variable | Valor por defecto |
| --- | --- |
| `PORT` | `3001` |
| `WEB_ORIGIN` | `http://localhost:3000` |

## Oracle local

Desde la raíz del repositorio:

```bash
cp .env.example .env
docker compose up -d oracle
docker compose ps
```

El contenedor crea el usuario de aplicación, el servicio `FREEPDB1` y el volumen `oracle-data`. La base queda disponible en `localhost:1521` cuando el estado de salud es `healthy`. Para detenerla sin borrar datos, `docker compose stop oracle`; para borrar también el volumen, `docker compose down -v`.

Las credenciales viven solo en el `.env` de la raíz y en `apps/api/.env`, ambos ignorados por Git. Nunca versionar esos archivos ni pegar secretos en la documentación.

## Verificación

```bash
npm run build
npm start
curl http://localhost:3001/health
```
