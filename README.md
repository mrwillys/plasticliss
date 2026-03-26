# Sistema de Gestion Plasticliss

Sistema de gestion empresarial para Plasticliss con frontend React y backend Node.js + Express. Esta version queda preparada para trabajar con PostgreSQL en la nube y permitir uso desde varias computadoras apuntando a una misma base remota.

## Estado actual del proyecto

- Base de datos principal preparada para PostgreSQL remoto
- Modelos Prisma conservados
- Login, productos, compras, pedidos, proformas y exportacion a Excel mantenidos
- Frontend y backend separados para futura integracion con Electron
- Scripts incluidos para exportar datos desde SQLite e importarlos a PostgreSQL

## Estructura

```text
Software Plasticliss/
├─ backend/
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  ├─ seed.js
│  │  └─ migrations/
│  ├─ scripts/
│  │  ├─ export-sqlite-data.js
│  │  └─ import-postgres-data.js
│  ├─ src/
│  ├─ .env
│  ├─ .env.example
│  └─ package.json
├─ frontend/
│  ├─ public/
│  ├─ src/
│  ├─ .env
│  ├─ .env.example
│  └─ package.json
└─ README.md
```

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- ORM: Prisma
- Base remota: PostgreSQL
- PDF de proformas: Puppeteer desde HTML/CSS
- Excel: ExcelJS
- Auth: JWT + bcryptjs

## Requisitos previos

- Node.js 20 o superior
- npm 10 o superior
- Una base PostgreSQL en la nube o en un servidor accesible desde todas las PCs

## Configuracion de PostgreSQL en la nube

Puedes usar proveedores como:

- Supabase
- Railway
- Neon
- Render PostgreSQL
- Un servidor PostgreSQL propio con IP publica o VPN

### Datos que necesitas del proveedor

- host
- puerto
- nombre de base
- usuario
- contraseña
- SSL si el proveedor lo exige

### Ejemplo de `DATABASE_URL`

```env
DATABASE_URL="postgresql://postgres:tu_clave@tu_host:5432/plasticliss?schema=public"
```

Si tu proveedor exige SSL adicional, normalmente agregas parametros a la URL segun el servicio.

## Variables de entorno

### Backend

Archivo: `backend/.env`

```env
PORT=4000
DATABASE_URL="postgresql://postgres:tu_clave@tu_host:5432/plasticliss?schema=public"
JWT_SECRET="cambia-esta-clave-segura"
DEFAULT_ADMIN_EMAIL="admin@plasticliss.com"
DEFAULT_ADMIN_PASSWORD="Admin6102"
LEGACY_SQLITE_PATH="./prisma/inventario.db"
```

### Frontend

Archivo: `frontend/.env`

Para desarrollo local con backend en tu misma PC:

```env
VITE_API_URL=http://localhost:4000/api
```

Para pruebas desde otras PCs contra un backend remoto o una IP LAN:

```env
VITE_API_URL=http://IP_O_DOMINIO_DEL_BACKEND:4000/api
```

## Instalacion

### Backend

```bash
cd backend
npm install
npx prisma generate
```

### Frontend

```bash
cd frontend
npm install
```

## Migraciones con PostgreSQL

Como este proyecto originalmente nacio con SQLite, debes generar y aplicar la primera migracion PostgreSQL desde tu entorno local.

### Opcion recomendada para base nueva en PostgreSQL

```bash
cd backend
npx prisma migrate dev --name init_postgresql
```

Luego en entornos posteriores:

```bash
cd backend
npx prisma migrate deploy
```

Si solo quieres sincronizar el esquema rapidamente en una base vacia de prueba:

```bash
cd backend
npx prisma db push
```

## Levantar el sistema

### Backend

```bash
cd backend
npm run dev
```

### Frontend

```bash
cd frontend
npm run dev
```

## Uso desde varias PCs

Para que varias computadoras usen el mismo sistema:

1. Todas deben apuntar a la misma `DATABASE_URL` de PostgreSQL.
2. Todas deben usar el mismo backend o varios backends conectados a esa misma base.
3. Cada frontend debe tener `VITE_API_URL` apuntando al backend accesible.

### Escenario simple recomendado

- PostgreSQL en la nube
- Backend desplegado en una sola PC o servidor accesible en red
- Frontend ejecutado en cada PC apuntando al mismo backend

### Prueba rapida en una red local

1. En la PC principal ejecuta el backend.
2. Averigua la IP local de esa PC.
3. En las otras PCs coloca en `frontend/.env`:

```env
VITE_API_URL=http://IP_DE_LA_PC_PRINCIPAL:4000/api
```

4. Ejecuta el frontend en cada equipo.

## Migrar datos actuales desde SQLite a PostgreSQL

Se dejaron scripts para mover la informacion actual.

### Paso 1. Exportar desde SQLite

Coloca tu base anterior en:

`backend/prisma/inventario.db`

O cambia la ruta en:

`LEGACY_SQLITE_PATH`

Luego ejecuta:

```bash
cd backend
npm run migrate:data:export-sqlite
```

Esto genera:

`backend/data/sqlite-export.json`

### Paso 2. Crear la estructura en PostgreSQL

Con tu `DATABASE_URL` remota ya configurada:

```bash
cd backend
npx prisma migrate dev --name init_postgresql
```

o en base vacia:

```bash
cd backend
npx prisma db push
```

### Paso 3. Importar a PostgreSQL

```bash
cd backend
npm run migrate:data:import-postgres -- --reset
```

El flag `--reset` limpia previamente las tablas de PostgreSQL antes de importar.

### Orden de importacion que ya maneja el script

- BusinessSettings
- User
- Supplier
- Product
- Customer
- Purchase
- PurchaseItem
- Order
- OrderItem
- Proforma
- ProformaItem
- InventoryMovement

## Login y usuarios

Credenciales iniciales del administrador:

- correo: `admin@plasticliss.com`
- contraseña: `Admin6102`

Si no existe ningun usuario, el backend crea este administrador automaticamente al arrancar.

## Logo

Coloca tu logo en:

`frontend/public/logo.png`

Se usa en:

- login
- barra lateral
- proformas PDF

## Que sigue para Electron

Todavia no se empaqueta con Electron, pero el proyecto ya esta mejor preparado porque:

- frontend y backend estan desacoplados
- la base ya no depende de un archivo local SQLite
- la API se configura por variables de entorno
- la logica del negocio permanece en el backend

Cuando pases a Electron mas adelante, la recomendacion es:

1. Mantener React como interfaz.
2. Ejecutar o empaquetar el backend como proceso local o remoto segun tu estrategia.
3. Reutilizar `VITE_API_URL` para alternar entre entorno local, LAN o nube.

## Importante

En este entorno no estaban disponibles `node`, `npm` ni `git`, asi que no pude ejecutar migraciones reales ni probar la conexion a PostgreSQL. El codigo y la configuracion quedaron preparados, pero debes correr los comandos en tu maquina para finalizar la transicion.
