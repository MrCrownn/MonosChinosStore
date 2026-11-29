# Despliegue en AWS

## Arquitectura

```
Frontend React   ->   S3 (sitio web estático)
Backend + MySQL  ->   EC2 (Docker Compose, puerto 80)
```

La instancia ejecuta el backend y MySQL en contenedores. El frontend se publica
como sitio estático en S3. MySQL no se expone a internet: solo es accesible desde
la red interna de Docker.

No se utilizan RDS, CloudFront, Application Load Balancer ni App Runner.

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

## Paso 1: prueba local del compose de producción

Desde `backend/`:

```powershell
copy .env.prod.example .env.prod
notepad .env.prod
```

Generar un secreto para JWT:

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

Para la prueba local, `CORS_ORIGINS` debe apuntar al servidor de desarrollo:

```env
CORS_ORIGINS=http://localhost:5173
SEED_ENABLED=true
```

Iniciar los servicios:

```powershell
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

Verificar:

- API: `http://localhost/api/productos`
- Logs: `docker compose -f docker-compose.prod.yml logs -f backend`
- MySQL no publica puertos.

Detener los servicios:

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
4. Registrar la IP: se utiliza en el frontend y en CORS.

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

## Paso 4: backend

```bash
git clone https://github.com/USUARIO/REPOSITORIO.git
cd REPOSITORIO/backend

cp .env.prod.example .env.prod
nano .env.prod
```

Completar las variables:

```env
MYSQL_ROOT_PASSWORD=...
DB_PASSWORD=...
JWT_SECRET=...
CORS_ORIGINS=http://NOMBRE-BUCKET.s3-website-us-east-1.amazonaws.com
ADMIN_PASSWORD=...
DEMO_USER_PASSWORD=...
```

`JWT_SECRET` se genera con `openssl rand -base64 48`.

`ADMIN_PASSWORD` y `DEMO_USER_PASSWORD` se aplican en el primer arranque, cuando
la tabla de usuarios está vacía.

Construir e iniciar:

```bash
docker build -t monoschinos-backend .
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

Verificar:

```bash
docker compose -f docker-compose.prod.yml ps
curl -i http://localhost/api/productos
```

Desde el equipo local:

```powershell
Invoke-RestMethod "http://IP_ELASTICA/api/productos" | Select-Object -First 1
```

---

## Paso 5: frontend en S3

### Crear el bucket

1. S3 > Crear bucket.
2. Nombre único, por ejemplo `monoschinos-2026`.
3. Región `us-east-1`.
4. Desmarcar "Bloquear todo el acceso público".

### Habilitar sitio web estático

Propiedades > Alojamiento de sitios web estáticos > Habilitar:

- Documento de índice: `index.html`
- Documento de error: `index.html`

El documento de error permite que React Router resuelva rutas como `/carrito`
al recargar la página.

### Política de lectura

Permisos > Política del bucket:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicRead",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::NOMBRE-BUCKET/*"
    }
  ]
}
```

### Compilar y publicar

Desde `frontend/`:

```powershell
$env:VITE_API_URL="http://IP_ELASTICA"
npm run build
```

Subir el contenido de `dist/`:

```powershell
aws s3 sync dist/ s3://NOMBRE-BUCKET/ --delete
```

También se puede realizar desde la consola de S3, subiendo `index.html` y la
carpeta `assets/`.

La URL del sitio es:

```
http://NOMBRE-BUCKET.s3-website-us-east-1.amazonaws.com
```

---

## Paso 6: CORS

Editar `backend/.env.prod`:

```env
CORS_ORIGINS=http://NOMBRE-BUCKET.s3-website-us-east-1.amazonaws.com
```

El valor debe coincidir exactamente con la URL del sitio, sin barra final y con
`http`.

Reiniciar el backend:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

---

## Paso 7: verificación

### Seguridad

```powershell
curl.exe -i http://IP_ELASTICA/api/usuarios
# HTTP/1.1 401

Test-NetConnection IP_ELASTICA -Port 3306
# TcpTestSucceeded : False
```

`http://IP_ELASTICA/actuator/health` debe responder `UP` sin detalles.

### Rate limiting

El backend bloquea una combinación IP + usuario después de 5 intentos fallidos.
El sexto intento responde `429` durante 15 minutos. El contador se reinicia con
un login correcto o al vencer el bloqueo.

Variables disponibles:

```env
APP_LOGIN_MAX_INTENTOS=5
APP_LOGIN_VENTANA_MINUTOS=15
APP_LOGIN_BLOQUEO_MINUTOS=15
```

### Desactivar el seed

Después del primer arranque:

```env
SEED_ENABLED=false
```

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

---

## Actualización

Backend:

```bash
cd REPOSITORIO
git pull
cd backend
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

Frontend:

```powershell
$env:VITE_API_URL="http://IP_ELASTICA"
npm run build
aws s3 sync dist/ s3://NOMBRE-BUCKET/ --delete
```

---

## Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| `Falta JWT_SECRET en .env.prod` | Variable sin definir o `--env-file` omitido |
| MySQL en estado `unhealthy` | Credenciales distintas entre el volumen y `.env.prod` |
| Error de CORS | `CORS_ORIGINS` no coincide con la URL del sitio |
| Error 403 al recargar una ruta | Falta el documento de error `index.html` |
| La página carga sin datos | `VITE_API_URL` incorrecta; recompilar el frontend |
| Política del bucket rechazada | "Bloquear todo el acceso público" sigue activo |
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
- Si se ejecuta Reset en el laboratorio, se pierden la instancia, el bucket y los
  datos.

---

## Mejoras opcionales

- HTTPS mediante un dominio `nip.io` y Caddy.
- Copias de seguridad de MySQL con `mysqldump` a S3.
- Migraciones con Flyway en lugar de `ddl-auto=update`.
- CloudFront delante del bucket.
- Documentación OpenAPI en desarrollo.
