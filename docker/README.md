# RadiusDesk Legacy — Docker Deployment Guide

## Requirements

- Docker (20.10+)
- Docker Compose (v2)
- Git

## Project Structure

```
project/
├── docker/
│   ├── radiusdesk-web/
│   │   ├── docker-compose.yml
│   │   ├── Dockerfile
│   │   ├── entrypoint.sh
│   │   ├── config/
│   │   │   ├── cron/
│   │   │   ├── freeradius/3.0/
│   │   │   ├── init.d/
│   │   │   ├── nginx/
│   │   │   │   ├── crt/          # SSL certificates
│   │   │   │   ├── http.conf
│   │   │   │   └── https.conf
│   │   │   ├── php/
│   │   │   └── supervisor/
│   │   ├── data/
│   │   │   └── autorun/
│   │   └── www/                  # Project code goes here
│   └── radiusdesk-mariadb/
│       ├── docker-compose.yml
│       ├── Dockerfile
│       ├── entrypoint.sh
│       └── data/
│           ├── db_conf/
│           ├── db_data/
│           │   └── data/         # Persistent DB storage (created automatically)
│           └── db_startup/       # Initialization SQL scripts
└── www/                          # Web application code (optional, for Option B)
    ├── cake2/
    ├── cake3/
    ├── rd/
    ├── ws/
    ├── archive/
    ├── .env
    └── .env.example
```

---

## Option A — Clone repository directly into the docker directory

1. **Create the project directory and copy the docker configuration:**

   ```bash
   mkdir -p ~/radiusdesk-project && cd ~/radiusdesk-project
   # Copy the contents of the docker/ directory here
   ```

   After copying, the structure should look like:

   ```
   ~/radiusdesk-project/
   └── docker/
       ├── radiusdesk-web/
       └── radiusdesk-mariadb/
   ```

2. **Clone the web application repository:**

   ```bash
   git clone <repository-url> docker/radiusdesk-web/www
   ```

3. **Configure `.env`:**

   ```bash
   cp docker/radiusdesk-web/www/.env.example docker/radiusdesk-web/www/.env
   nano docker/radiusdesk-web/www/.env
   ```

   Edit the parameters according to your environment (see the `.env` Parameters section).

---

## Option B — Clone repository separately, then move

1. **Clone the code repository:**

   ```bash
   git clone <repository-url> ./project-www
   cd project-www
   ```

2. **Copy the `docker/` directory** (with all Docker files, configs, etc.) into the same or adjacent directory:

   ```bash
   # For example, copy docker/ into the project
   cp -r /path/to/docker ./
   ```

3. **Move the project code into the container directory:**

   ```bash
   mkdir -p docker/radiusdesk-web/www
   rsync -a --exclude='docker' ./ docker/radiusdesk-web/www/
   ```

   This copies all project files (cake2, cake3, rd, ws, .env, etc.) into `docker/radiusdesk-web/www/`, excluding the `docker/` directory itself.

4. **Configure `.env`:**

   ```bash
   cp docker/radiusdesk-web/www/.env.example docker/radiusdesk-web/www/.env
   nano docker/radiusdesk-web/www/.env
   ```

---

## `.env` Parameters

The `.env` file is located at `docker/radiusdesk-web/www/.env`.

| Parameter | Description | Example |
|---|---|---|
| `DEBUG` | Debug mode | `true` / `false` |
| `DB_HOST` | Database host (Docker service name) | `rdmariadb` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USER` | Database user | `rd` |
| `DB_PASS` | Database password | `rd` |
| `DB_NAME` | Database name | `rd` |
| `LDAP_CLI` | Use LDAP authentication | `true` / `false` |
| `LDAP_HOST` | LDAP server | |
| `LDAP_PORT` | LDAP port | `389` |
| `LDAP_IDENTITY` | LDAP bind DN | `uid=ntrd,ou=Agins,ou=PrivetPank,o=privat` |
| `LDAP_PASS` | LDAP password | |
| `LDAP_BASE_DN` | LDAP base DN | `ou=PrivetPank,o=privat` |
| `RADIUS_LOG_FILE` | FreeRADIUS log path | `/var/log/freeradius/radius.log` |
| `RADIUS_IP` | RADIUS server IP | `192.168.13.10` |
| `RADIUS_SECRET` | RADIUS shared secret | `testing123` |
| `UAM_URL` | UAM URL for ChilliSpot | `http://example.com/cake3/rd_cake/...` |
| `TZ` | Timezone | `Europe/Kyiv` |
| `WSPORT` | WebSocket server port | `8000` |
| `SSL` | Enable HTTPS | `true` / `false` |
| `SSL_CERT_PATH` | SSL certificate path (inside container) | `/etc/nginx/crt/cert.pem` |
| `SSL_KEY_PATH` | SSL key path (inside container) | `/etc/nginx/crt/key.pem` |

> **Note:** SSL certificates (`cert.pem`, `key.pem`) should be placed in `docker/radiusdesk-web/config/nginx/crt/`. They are copied into the container during build.

---

## MariaDB Setup

MariaDB uses a custom entrypoint that adjusts the UID/GID for the `mysql` user (default `999:999`).

Structure:

```
docker/radiusdesk-mariadb/
├── docker-compose.yml
├── Dockerfile
├── entrypoint.sh
└── data/
    ├── db_conf/                    # MySQL configs (mounted to /etc/mysql/conf.d)
    │   └── disable_strict_mode.cnf
    ├── db_data/
    │   └── data/                   # Persistent data (/var/lib/mysql)
    └── db_startup/                 # SQL scripts on first run
        ├── 00_db_priveleges.sql
        └── 01_full_template.sql
```

Create required directories (if missing):

```bash
mkdir -p docker/radiusdesk-mariadb/data/db_data/data
```

Database parameters are set via `environment` in `docker-compose.yml`:

| Variable | Description |
|---|---|
| `NEW_UID` | UID for the mysql user (should match the host file owner) |
| `NEW_GID` | GID for the mysql group |
| `MARIADB_USER` | Database user |
| `MARIADB_DATABASE` | Database name |
| `MARIADB_PASSWORD` | User password |

> **Note:** In `docker-compose.yml` the `container_name` is set to `rariusdesk-mariadb` — this may be a typo. Change it to `radiusdesk-mariadb` if needed.

---

## Docker Network

Both services communicate through the shared `br-radiusdesk` network. Create it before starting:

```bash
docker network create br-radiusdesk
```

> If the network already exists, this command will fail with an error — that is normal.

---

## SSL Certificates (optional)

If using HTTPS (`SSL=true`), place your certificate files in:

```
docker/radiusdesk-web/config/nginx/crt/
├── cert.pem
└── key.pem
```

They are automatically copied into the container during the Docker image build.

Generate self-signed certificates for testing:

```bash
mkdir -p docker/radiusdesk-web/config/nginx/crt
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout docker/radiusdesk-web/config/nginx/crt/key.pem \
  -out docker/radiusdesk-web/config/nginx/crt/cert.pem \
  -subj "/CN=radiusdesk.local"
```

---

## Build and Run

### MariaDB

```bash
cd docker/radiusdesk-mariadb
docker compose up -d --build
```

### Web (RadiusDesk)

```bash
cd docker/radiusdesk-web
docker compose up -d --build
```

### View logs

```bash
docker compose logs -f
```

---

## Verification

1. **Check container status:**

   ```bash
   docker ps
   ```

   You should see:
   - `radiusdesk-legacy` (or your container name)
   - `radiusdesk-mariadb` (or `rariusdesk-mariadb`)

2. **Open in browser:**

   ```
   http://localhost
   ```

   If using HTTPS:

   ```
   https://localhost
   ```

3. **Check FreeRADIUS:**

   ```bash
   docker exec radiusdesk-legacy radtest testuser testpass localhost 0 testing123
   ```

4. **Check WebSocket server:**

   ```bash
   curl http://localhost:8000
   ```

---

## Shutdown

```bash
# Stop web
cd docker/radiusdesk-web && docker compose down

# Stop MariaDB
cd docker/radiusdesk-mariadb && docker compose down
```

To stop and remove volumes (this will delete database data):

```bash
docker compose down -v
```
