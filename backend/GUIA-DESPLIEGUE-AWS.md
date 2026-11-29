# Despliegue en AWS

## Arquitectura

```
EC2 :80  →  Nginx (frontend React)
              └── /api/*  →  backend:8080
                                └── MySQL
```

Todo se ejecuta en una sola instancia EC2 mediante Docker Compose:

- **Nginx** sirve el build de React y redirige `/api` al backend.
- **Backend** Spring Boot escucha en el puerto 8080 dentro de la red de Docker.
- **MySQL** no publica puertos y solo es accesible desde el backend.

No se utilizan S3, CloudFront, RDS, Application Load Balancer ni App Runner.

## Puertos

| Puerto | Origen | Uso |
|---|---|---|
| 22 | IP del administrador | SSH |
| 80 | 0.0.0.0/0 | Frontend y API |

El puerto 3306 no debe abrirse en el security group.

## Requisitos

- Cuenta de AWS Academy Learner Lab iniciada.
- Repositorio del proyecto en GitHub.
- Docker y Git disponibles en la instancia.

---

## Paso 1: prueba local (opcional)

Desde `backend/`:

```powershell
copy .env.prod.example .env.prod
notepad .env.prod
```

Para la prueba local:

```env
CORS_ORIGINS=http://localhost
SEED_ENABLED=true
```

Generar un secreto para JWT:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

Construir y levantar:

```powershell
docker build -t monoschinos-backend:prod .
docker build -t monoschinos-frontend:prod ..\frontend
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

Abrir `http://localhost`. Detener con:

```powershell
docker compose -f docker-compose.prod.yml down
```

---

## Paso 2: instancia EC2

1. Iniciar el laboratorio y abrir la consola de AWS.
2. Crear una instancia EC2 con las siguientes opciones:
   - Nombre: `monoschinos-api`
   - AMI: Amazon Linux 2023
   - Tipo: `t3.small`
   - Par de claves: `vockey`
   - Almacenamiento: 8 GiB o más
   - Security group: SSH (22) desde la IP administrativa y HTTP (80) desde
     cualquier origen.
3. Asignar una dirección IP elástica y asociarla a la instancia.
4. Registrar la IP: será la URL del sitio.

La clave privada (`labsuser.pem`) no debe incorporarse al repositorio.

### Protección de la clave en Windows (opcional)

Si se utiliza SSH desde Windows:

```powershell
icacls labsuser.pem /inheritance:r
icacls labsuser.pem /grant:r "$($env:USERNAME):(R)"
```

También es posible utilizar la terminal integrada del laboratorio.

---

## Paso 3: Docker en la instancia

```bash
sudo dnf update -y
sudo dnf install -y docker git
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user
```

Instalar el plugin de Compose:

```bash
sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
```

Cerrar y volver a abrir la sesión para aplicar el grupo `docker`.

---

## Paso 4: configurar el entorno

```bash
git clone https://github.com/USUARIO/REPOSITORIO.git
cd REPOSITORIO/backend

cp .env.prod.example .env.prod
nano .env.prod
```

Completar las variables:

```env
MYSQL_ROOT_PASSWORD=...
DB_NAME=monoschinos
DB_USER=monoschinos
DB_PASSWORD=...
JWT_SECRET=...
JWT_EXPIRATION_MS=1800000
CORS_ORIGINS=http://IP_ELASTICA
TZ=America/Santiago
SEED_ENABLED=true
ADMIN_PASSWORD=...
DEMO_USER_PASSWORD=...
APP_LOGIN_MAX_INTENTOS=5
APP_LOGIN_VENTANA_MINUTOS=15
APP_LOGIN_BLOQUEO_MINUTOS=15
```

`JWT_SECRET` se genera con `openssl rand -base64 48`.

`ADMIN_PASSWORD` y `DEMO_USER_PASSWORD` se aplican en el primer arranque, cuando
la tabla de usuarios está vacía.

> `CORS_ORIGINS` no es necesario para el funcionamiento porque el sitio y la API
> comparten origen, pero el compose lo exige. Se indica la IP de la instancia.

---

## Paso 5: construir y levantar

La versión del plugin de Compose instalada puede requerir una versión reciente
de buildx. Para evitar esa dependencia, construir las imágenes por separado:

```bash
docker build -t monoschinos-backend:prod .
docker build -t monoschinos-frontend:prod ../frontend
```

Luego iniciar los servicios:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

Verificar:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod ps
docker compose -f docker-compose.prod.yml --env-file .env.prod logs -f backend
```

Esperar el mensaje `Started MonosChinosApplication`.

Si se prefiere usar `--build`, instalar buildx:

```bash
sudo curl -SL https://github.com/docker/buildx/releases/download/v0.39.1/buildx-v0.39.1.linux-amd64 \
  -o /usr/local/lib/docker/cli-plugins/docker-buildx
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-buildx
docker buildx version
```

---

## Paso 6: verificación

Desde el navegador o desde el equipo local:

```powershell
Invoke-RestMethod "http://IP_ELASTICA/api/productos" | Select-Object -First 1
Invoke-RestMethod "http://IP_ELASTICA/actuator/health"
```

Abrir `http://IP_ELASTICA` y comprobar el catálogo y el login.

### Seguridad

```powershell
curl.exe -i http://IP_ELASTICA/api/usuarios
# HTTP/1.1 401

Test-NetConnection IP_ELASTICA -Port 3306
# TcpTestSucceeded : False
```

### Rate limiting

El backend bloquea una combinación IP + usuario después de 5 intentos fallidos.
El sexto intento responde `429` durante 15 minutos. El contador se reinicia con
un login correcto o al vencer el bloqueo.

### Desactivar el seed

Después del primer arranque:

```env
SEED_ENABLED=false
```

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --force-recreate backend
```

---

## Actualización

```bash
cd REPOSITORIO
git pull

cd backend
docker build -t monoschinos-backend:prod .
docker build -t monoschinos-frontend:prod ../frontend
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --force-recreate
```

---

## Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| `502 Bad Gateway` | El backend todavía no arrancó o está reiniciándose |
| `Falta JWT_SECRET en .env.prod` | Variable sin definir o `--env-file` omitido |
| MySQL en estado `unhealthy` | Credenciales distintas entre el volumen y `.env.prod` |
| Error 404 al recargar una ruta | El contenedor de Nginx no se reconstruyó con el `nginx.conf` actual |
| La página carga sin datos | El backend no responde; revisar `logs backend` |
| Login 401 | Clave distinta a la del seed o `JWT_SECRET` modificado |
| Login 429 | Rate limiting activo |
| Pérdida de datos al reiniciar | Se ejecutó Reset del laboratorio |

---

## Limitaciones del entorno

- La sesión del laboratorio dura aproximadamente 4 horas. La instancia se detiene
  al finalizar y se reinicia al comenzar una nueva sesión; los datos permanecen
  en el volumen EBS.
- El saldo inicial es de USD 100.
- No se configura HTTPS. El sitio y la API utilizan HTTP, por lo que las
  credenciales y el token viajan sin cifrar.
- Si se ejecuta Reset en el laboratorio, se pierden la instancia y los datos.

---

## Mejoras opcionales

- HTTPS mediante un dominio `nip.io` y Caddy delante de Nginx.
- Copias de seguridad de MySQL con `mysqldump` a S3.
- Migraciones con Flyway en lugar de `ddl-auto=update`.
- Documentación OpenAPI en desarrollo.
