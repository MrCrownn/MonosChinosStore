# Monos Chinos Store

Aplicación de comercio electrónico de música japonesa, anime y manga. Incluye
catálogo, carrito, checkout, autenticación con JWT, panel de administración y
registro de auditoría.

## Tecnologías

| Componente | Tecnología |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Backend | Java 17, Spring Boot 4, Spring Security, JWT |
| Base de datos | MySQL 8 |
| Despliegue | Docker Compose en EC2: Nginx, backend y MySQL |

## Estructura

```
.
├── backend/                 API REST en Spring Boot
│   ├── src/main/java/       controladores, servicios, seguridad y entidades
│   ├── src/main/resources/  configuración y datos iniciales
│   ├── Dockerfile
│   ├── docker-compose.yml           # desarrollo: backend + MySQL
│   ├── docker-compose.prod.yml      # producción: Nginx + backend + MySQL
│   └── GUIA-DESPLIEGUE-AWS.md
└── frontend/                aplicación React
    ├── src/
    ├── public/img/
    ├── Dockerfile
    ├── nginx.conf
    └── vite.config.ts
```

## Ejecución local

### 1. Backend

```powershell
cd backend
copy .env.example .env
docker compose up -d --build
```

- API: `http://localhost:8081`
- MySQL: `localhost:3310`, solo para inspección
- Estado: `http://localhost:8081/actuator/health`

Ejecución sin Docker:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Ejecución sin MySQL, utilizando H2:

```powershell
cd backend
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=h2
```

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

- Aplicación: `http://localhost:5173`
- El proxy de Vite envía `/api` al backend en el puerto 8081.
- En desarrollo, `VITE_API_URL` debe permanecer vacío.

### 3. Datos iniciales

Los datos de `backend/src/main/resources/seed/db.json` se cargan únicamente si
la base está vacía. Las claves iniciales se definen con
`APP_SEED_ADMIN_PASSWORD` y `APP_SEED_DEMO_PASSWORD` (ver
`backend/.env.example`).

## Pruebas

```powershell
cd backend
.\mvnw.cmd test

cd ..\frontend
npm run build
```

## Despliegue

Guía de despliegue en AWS:

[`backend/GUIA-DESPLIEGUE-AWS.md`](backend/GUIA-DESPLIEGUE-AWS.md)

## Seguridad

- Las variables de entorno no se incluyen en el repositorio.
- El inicio de sesión tiene un límite de intentos por IP y usuario.
- MySQL no publica puertos en producción.
- Las credenciales de prueba no se muestran en la compilación de producción.
