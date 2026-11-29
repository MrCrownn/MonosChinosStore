# Backend - Monos Chinos Store

API REST del e-commerce. Implementada con Java 17, Spring Boot 4, Spring
Security, JWT, Spring Data JPA y MySQL 8. La imagen Docker está preparada para
publicarse en una instancia EC2.

## Estructura

```
backend/
├── Dockerfile                       # Imagen para producción
├── docker-compose.yml               # Backend + MySQL en Docker
├── docker-compose.host-mysql.yml    # Backend con MySQL externo
├── docker-compose.prod.yml          # Producción en una instancia EC2
├── .env.example
├── .env.prod.example
├── .dockerignore
├── GUIA-DESPLIEGUE-AWS.md
├── pom.xml
├── mvnw / mvnw.cmd
└── src/main/
    ├── java/com/monoschinos/backend/
    │   ├── MonosChinosApplication.java
    │   ├── config/                # Seguridad, CORS y carga inicial
    │   ├── controller/            # Endpoints REST
    │   ├── dto/                   # Request / Response
    │   ├── exception/             # Errores y manejador global
    │   ├── model/                 # Entidades JPA
    │   ├── repository/            # Repositorios Spring Data
    │   ├── security/              # JWT y rate limiting
    │   └── service/               # Lógica de negocio
    └── resources/
        ├── application.properties
        ├── application-h2.properties
        └── seed/db.json
```

## Requisitos

- Docker Desktop (recomendado), o
- Java 17 y MySQL 8 para ejecución sin Docker.

Maven no es necesario: el proyecto incluye `mvnw` y `mvnw.cmd`.

---

# Opción 1: backend y MySQL en Docker (recomendada)

Levanta el backend y MySQL en una red interna. MySQL se publica en el puerto
**3310** para evitar conflictos con una instalación local en 3308, y la API en el
puerto **8081**.

```bat
cd backend
copy .env.example .env
notepad .env
docker compose up -d --build
```

Las claves de `.env` pueden modificarse; los valores por defecto son funcionales
para desarrollo.

| Servicio | Desde el host | Usuario / clave | Base |
|---|---|---|---|
| API | `http://localhost:8081` | - | - |
| MySQL | `localhost:3310` | `monoschinos` / `monoschinos` | `monoschinos` |
| MySQL root | `localhost:3310` | `root` / `root` | - |

El backend se conecta internamente a `mysql:3306`. El puerto 3310 solo se
publica para inspeccionar la base con Workbench o DBeaver.

### Uso del puerto 3308

Si existe un MySQL local escuchando en 3308 y se detiene, el contenedor puede
utilizar ese puerto:

```properties
MYSQL_HOST_PORT=3308
```

También es posible cambiar el puerto de la API:

```properties
BACKEND_HOST_PORT=8082
```

### Comandos útiles

```bat
docker compose ps                     # estado
docker compose logs -f backend        # logs de la API
docker compose logs -f mysql          # logs de MySQL
docker compose restart backend        # reiniciar la API
docker compose down                   # detener (conserva datos)
docker compose down -v                # detener y borrar la base
docker compose up -d --build          # reconstruir tras cambios
```

### Verificación

```powershell
Invoke-RestMethod http://localhost:8081/api/productos | Select-Object -First 1
Invoke-RestMethod http://localhost:8081/actuator/health
```

### Reiniciar la base

```bat
docker compose down -v
docker compose up -d --build
```

Al arrancar con las tablas vacías se cargan los datos de
`src/main/resources/seed/db.json`.

---

# Opción 2: solo el backend en Docker con MySQL externo

Útil cuando ya existe un MySQL en funcionamiento: local en 3308, en un servidor
o en RDS.

```bat
copy .env.example .env
notepad .env
docker compose -f docker-compose.host-mysql.yml up -d --build
```

Completar en `.env`:

```properties
SPRING_DATASOURCE_USERNAME=usuario
SPRING_DATASOURCE_PASSWORD=clave
```

Por defecto se conecta a `host.docker.internal:3308`. Para apuntar a otro MySQL:

```properties
SPRING_DATASOURCE_URL=jdbc:mysql://mi-rds.amazonaws.com:3308/monoschinos?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&characterEncoding=UTF-8
```

Consideraciones:

- `host.docker.internal` funciona en Docker Desktop (Windows y macOS). En Linux
  se resuelve mediante `extra_hosts`.
- El MySQL debe aceptar conexiones remotas. Se requiere un usuario `usuario@'%'`
  y `bind-address = 0.0.0.0` en `my.ini` o `my.cnf`.
- En esta opción Docker no publica ningún MySQL; el backend utiliza la instancia
  externa. Si no está en `host.docker.internal:3308`, se debe ajustar
  `SPRING_DATASOURCE_URL`.

---

# Opción 3: ejecución local sin Docker

## 1. MySQL

Crear la base y el usuario:

```sql
CREATE DATABASE monoschinos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'monoschinos'@'%' IDENTIFIED BY 'monoschinos';
GRANT ALL PRIVILEGES ON monoschinos.* TO 'monoschinos'@'%';
FLUSH PRIVILEGES;
```

## 2. Variables y arranque

PowerShell:

```powershell
$env:SPRING_DATASOURCE_USERNAME="monoschinos"
$env:SPRING_DATASOURCE_PASSWORD="monoschinos"
cd backend
.\mvnw.cmd spring-boot:run
```

Linux o macOS:

```bash
export SPRING_DATASOURCE_USERNAME=monoschinos
export SPRING_DATASOURCE_PASSWORD=monoschinos
cd backend
./mvnw spring-boot:run
```

API: `http://localhost:8081`.

## 3. Sin MySQL

```bat
mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=h2
```

Utiliza H2 en `backend/data/`. Es un modo destinado a pruebas.

---

## Datos iniciales

La primera vez, con las tablas vacías, se carga
`src/main/resources/seed/db.json`:

- 3 usuarios, con claves cifradas mediante BCrypt
- 4 categorías
- 21 productos
- 2 pedidos de ejemplo
- Una imagen de galería de tipo PORTADA por producto, utilizando su `img`

Cuentas de prueba:

| Usuario | Clave | Rol | Activo |
|---|---|---|---|
| `admin` | `APP_SEED_ADMIN_PASSWORD` | admin | sí |
| `ncorona` | `APP_SEED_DEMO_PASSWORD` | user | sí |
| `igarin` | `APP_SEED_DEMO_PASSWORD` | user | no |

Si las variables no se definen, el seed utiliza las claves de `seed/db.json`,
válidas únicamente para desarrollo local. En el compose de producción son
obligatorias.

En el primer arranque en AWS se utiliza `APP_SEED_ENABLED=true`; luego puede
cambiarse a `false`.

---

## Autenticación

`POST /api/auth/login` acepta **usuario o correo electrónico** en el campo
`usuario`, junto con la clave. Devuelve un JWT que se envía en las peticiones
protegidas:

```
Authorization: Bearer <token>
```

```json
{ "usuario": "admin@demo.cl", "clave": "TU_CLAVE_ADMIN" }
```

También acepta el nombre de usuario:

```json
{ "usuario": "admin", "clave": "TU_CLAVE_ADMIN" }
```

Respuesta:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tipo": "Bearer",
  "expira": 1763942400000,
  "usuario": {
    "id": 1,
    "usuario": "admin",
    "nombre": "Administrador",
    "email": "admin@demo.cl",
    "rol": "admin",
    "activo": true
  }
}
```

`expira` se expresa en milisegundos (epoch).

### PowerShell

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:8081/api/auth/login `
  -ContentType 'application/json' `
  -Body '{"usuario":"admin","clave":"TU_CLAVE_ADMIN"}'

$headers = @{ Authorization = "Bearer $($login.token)" }
Invoke-RestMethod -Uri http://localhost:8081/api/pedidos -Headers $headers
```

### curl

```bash
TOKEN=$(curl -s -X POST http://localhost:8081/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"usuario":"admin","clave":"TU_CLAVE_ADMIN"}' | jq -r .token)

curl http://localhost:8081/api/pedidos -H "Authorization: Bearer $TOKEN"
```

## Endpoints

### Autenticación

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/auth/login` | público | Login con usuario o correo y clave |
| POST | `/api/auth/registro` | público | Crear cuenta con rol user |
| GET | `/api/auth/me` | autenticado | Usuario del token |
| PUT | `/api/auth/me/clave` | autenticado | Cambiar la propia clave |

### Productos

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/productos` | público | Lista |
| GET | `/api/productos/{id}` | público | Detalle |
| POST | `/api/productos` | admin | Crear |
| PUT | `/api/productos/{id}` | admin | Actualizar |
| DELETE | `/api/productos/{id}` | admin | Eliminar |

### Imágenes de producto

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/productos/{id}/imagenes` | público | Lista la galería |
| POST | `/api/productos/{id}/imagenes` | admin | Agregar imagen |
| PUT | `/api/productos/{id}/imagenes/{imagenId}` | admin | Editar imagen |
| DELETE | `/api/productos/{id}/imagenes/{imagenId}` | admin | Eliminar imagen |

Tipos válidos: `PORTADA`, `BANNER` y `GALERIA`. Solo puede existir una portada
por producto; si se crea o edita otra, la anterior pasa a `GALERIA`. Si se borra
la portada, la primera imagen restante pasa a ser portada. La portada de la
galería también actualiza el campo `img` del producto, utilizado por el catálogo.

```json
{
  "url": "https://cdn.ejemplo.cl/productos/naruto.webp",
  "tipo": "PORTADA",
  "optimizacion": "WebP 800x600",
  "orden": 0
}
```

La URL debe comenzar con `https://`, `http://` o `/`.

### Categorías

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/categorias` | público | Lista |
| GET | `/api/categorias/{id}` | público | Detalle |
| POST | `/api/categorias` | admin | Crear |
| PUT | `/api/categorias/{id}` | admin | Actualizar y renombrar productos |
| DELETE | `/api/categorias/{id}` | admin | Eliminar (409 si tiene productos) |

### Pedidos

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/pedidos` | público | Crear pedido |
| GET | `/api/pedidos` | autenticado | Admin: todos. Usuario: los propios |
| GET | `/api/pedidos/mios` | autenticado | Solo los del usuario |
| PATCH | `/api/pedidos/{id}/estado` | admin | Cambiar estado |
| PATCH | `/api/pedidos/{id}` | admin | Alias compatible |

Estados: `pendiente`, `enviado`, `entregado` y `cancelado`.

```json
{ "estado": "enviado" }
```

### Usuarios

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/usuarios` | admin | Lista usuarios sin claves |
| GET | `/api/usuarios/{id}` | admin | Detalle de un usuario |
| POST | `/api/usuarios` | admin | Crear usuario con rol y estado |
| PUT | `/api/usuarios/{id}` | admin | Actualizar datos, rol y estado |
| PATCH | `/api/usuarios/{id}/estado` | admin | Activar o desactivar |
| PATCH | `/api/usuarios/{id}/rol` | admin | Cambiar rol |
| PUT | `/api/usuarios/{id}/clave` | admin | Restablecer clave |
| DELETE | `/api/usuarios/{id}` | admin | Eliminar usuario |

El registro público (`POST /api/auth/registro`) siempre crea un usuario con rol
`user`. Solo un administrador puede asignar el rol `admin`.

### Auditoría

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/auditoria` | admin | Últimos 300 eventos |
| GET | `/api/auditoria?usuario=...&entidad=...&accion=...` | admin | Filtrar eventos |

Se auditan el login (correcto, fallido y bloqueado), el registro y la gestión de
usuarios, los cambios de producto y categoría, la creación de pedidos, los
cambios de estado y las modificaciones de la galería. Nunca se almacenan claves
ni tokens.

### Estado del servicio

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/actuator/health` | público | Estado para Docker y AWS |

## Reglas de negocio

- Las claves se almacenan con BCrypt y nunca se devuelven.
- El login rechaza usuarios inactivos (`403`).
- El registro público crea siempre usuarios con rol `user`.
- Un administrador no puede eliminar su propia cuenta.
- Debe existir al menos un administrador activo. No es posible desactivar,
  degradar ni eliminar al último administrador.
- La auditoría registra login, usuarios, productos, categorías, pedidos y
  galería.
- La galería almacena URLs y metadatos; no guarda archivos binarios en MySQL.
- `POST /api/pedidos` es público. Con token, el pedido queda asociado al usuario.
- El servidor no confía en los valores de precio, subtotal, envío, total, fecha
  ni estado enviados por el cliente:
  - toma precios y nombres desde la base,
  - calcula subtotal y total,
  - aplica envío gratuito desde `$50.000`; en caso contrario, `$4.990`,
  - fija la fecha y el estado inicial `pendiente`.
- Al crear un pedido se descuenta stock y se valida la disponibilidad.
- El precio anterior (`precioAnt`) solo se guarda si es mayor que el precio
  actual.
- El formulario no expone el precio anterior. Si un administrador reduce el
  precio, el sistema conserva el valor anterior y lo muestra como oferta. El
  backend aplica la misma regla cuando recibe `precioAnt` en 0.
- Al cancelar un pedido se devuelve el stock; al reactivarlo se descuenta
  nuevamente.
- No se puede eliminar una categoría con productos (`409`).
- Al renombrar una categoría se actualizan sus productos.
- Un usuario normal solo puede ver sus propios pedidos.
- El JWT expira a los 30 minutos por defecto.

## Errores

```json
{
  "mensaje": "Usuario o clave incorrectos.",
  "errores": null
}
```

Error de validación (`400`):

```json
{
  "mensaje": "Revisa los datos enviados",
  "errores": {
    "email": "El email no es válido",
    "items": "El pedido debe tener al menos un producto"
  }
}
```

Códigos: `400`, `401`, `403`, `404`, `409` y `500`.

## Variables de entorno

| Variable | Valor por defecto |
|---|---|
| `SERVER_PORT` | `8081` local / `8080` dentro de Docker |
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://localhost:3308/monoschinos?...` |
| `SPRING_DATASOURCE_USERNAME` | `root` |
| `SPRING_DATASOURCE_PASSWORD` | vacío |
| `APP_JWT_SECRET` | secreto de desarrollo |
| `APP_JWT_EXPIRATION_MS` | `1800000` |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` |
| `APP_SEED_ENABLED` | `true` |
| `APP_SEED_ADMIN_PASSWORD` | vacío (utiliza la clave del seed) |
| `APP_SEED_DEMO_PASSWORD` | vacío (utiliza la clave del seed) |
| `APP_LOGIN_MAX_INTENTOS` | `5` |
| `APP_LOGIN_VENTANA_MINUTOS` | `15` |
| `APP_LOGIN_BLOQUEO_MINUTOS` | `15` |

En desarrollo, `docker-compose.yml` toma las variables desde `.env`. En
producción se utiliza `docker-compose.prod.yml` con `.env.prod`.

## AWS

La imagen está preparada con compilación multi-etapa, usuario sin privilegios,
`MaxRAMPercentage`, health check en `/actuator/health` y puerto interno 8080.

Guía completa: [`GUIA-DESPLIEGUE-AWS.md`](GUIA-DESPLIEGUE-AWS.md).

Resumen:

1. Crear una instancia EC2 Amazon Linux 2023 `t3.small` con IP elástica.
2. Abrir únicamente SSH (22) desde la IP administrativa y HTTP (80) desde
   internet.
3. Instalar Docker y clonar el repositorio.
4. Construir las imágenes del backend y del frontend.
5. Ejecutar `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d`.
6. Nginx sirve el frontend y redirige `/api` al backend.

Nginx publica el puerto **80**. El backend y MySQL solo son accesibles dentro
de la red de Docker.

## Conexión con el frontend

El frontend se encuentra en `frontend/` y consume la API mediante rutas `/api`.
En desarrollo, Vite redirige las peticiones a `http://127.0.0.1:8081`. En
producción, Nginx sirve el build de React y redirige `/api` al backend, por lo
que el sitio y la API comparten origen y no se requiere CORS.

Pantallas principales:

- `/registro`: registro público de usuarios.
- `/usuarios`: gestión de usuarios, solo administrador.
- `/auditoria`: visor de eventos, solo administrador.
- Botón **Galería** en cada producto del panel de administración.
- Miniaturas de la galería en el detalle público del producto.
