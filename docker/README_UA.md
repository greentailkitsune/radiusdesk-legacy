# RadiusDesk Legacy — Розгортання за допомогою Docker

## Вимоги

- Docker (версія 20.10+)
- Docker Compose (v2)
- Git

## Структура проекту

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
│   │   │   │   ├── crt/          # SSL сертифікати
│   │   │   │   ├── http.conf
│   │   │   │   └── https.conf
│   │   │   ├── php/
│   │   │   └── supervisor/
│   │   ├── data/
│   │   │   └── autorun/
│   │   └── www/                  # Сюди копіюється код проекту
│   └── radiusdesk-mariadb/
│       ├── docker-compose.yml
│       ├── Dockerfile
│       ├── entrypoint.sh
│       └── data/
│           ├── db_conf/
│           ├── db_data/
│           │   └── data/         # Персистентні дані БД (створюється автоматично)
│           └── db_startup/       # SQL-скрипти ініціалізації
└── www/                          # Web application code (опціонально, для Варіанту Б)
    ├── cake2/
    ├── cake3/
    ├── rd/
    ├── ws/
    ├── archive/
    ├── .env
    └── .env.example
```

---

## Варіант А — клонування репозиторію безпосередньо в каталог docker

1. **Створіть каталог проекту та скопіюйте docker-конфігурацію:**

   ```bash
   mkdir -p ~/radiusdesk-project && cd ~/radiusdesk-project
   # Скопіюйте сюди вміст каталогу docker/
   ```

   Після копіювання структура має виглядати так:

   ```
   ~/radiusdesk-project/
   └── docker/
       ├── radiusdesk-web/
       └── radiusdesk-mariadb/
   ```

2. **Клонуйте репозиторій з кодом веб-проекту:**

   ```bash
   git clone <repository-url> docker/radiusdesk-web/www
   ```

3. **Налаштуйте `.env`:**

   ```bash
   cp docker/radiusdesk-web/www/.env.example docker/radiusdesk-web/www/.env
   nano docker/radiusdesk-web/www/.env
   ```

   Відредагуйте параметри відповідно до вашого середовища (див. розділ «Параметри .env»).

---

## Варіант Б — клонування репозиторію окремо, потім перенесення

1. **Клонуйте репозиторій з кодом:**

   ```bash
   git clone <repository-url> ./project-www
   cd project-www
   ```

2. **Скопіюйте каталог `docker/`** (з усіма файлами Docker, конфігами тощо) у той самий або сусідній каталог:

   ```bash
   # Наприклад, скопіювати docker/ всередину проекту
   cp -r /шлях/до/docker ./
   ```

3. **Перенесіть код проекту в каталог для контейнера:**

   ```bash
   mkdir -p docker/radiusdesk-web/www
   rsync -a --exclude='docker' ./ docker/radiusdesk-web/www/
   ```

   Це скопіює всі файли проекту (cake2, cake3, rd, ws, .env тощо) у `docker/radiusdesk-web/www/`, виключаючи сам каталог `docker/`.

4. **Налаштуйте `.env`:**

   ```bash
   cp docker/radiusdesk-web/www/.env.example docker/radiusdesk-web/www/.env
   nano docker/radiusdesk-web/www/.env
   ```

---

## Параметри `.env`

Файл `.env` знаходиться в `docker/radiusdesk-web/www/.env`.

| Параметр | Опис | Приклад |
|---|---|---|
| `DEBUG` | Режим налагодження | `true` / `false` |
| `DB_HOST` | Хост бази даних (ім'я сервісу в Docker) | `rdmariadb` |
| `DB_PORT` | Порт MySQL | `3306` |
| `DB_USER` | Користувач БД | `rd` |
| `DB_PASS` | Пароль БД | `rd` |
| `DB_NAME` | Назва БД | `rd` |
| `LDAP_CLI` | Використовувати LDAP | `true` / `false` |
| `LDAP_HOST` | LDAP сервер | |
| `LDAP_PORT` | LDAP порт | `389` |
| `LDAP_IDENTITY` | LDAP DN для підключення | `uid=ntrd,ou=Agins,ou=PrivetPank,o=privat` |
| `LDAP_PASS` | LDAP пароль | |
| `LDAP_BASE_DN` | LDAP base DN | `ou=PrivetPank,o=privat` |
| `RADIUS_LOG_FILE` | Шлях до логу FreeRADIUS | `/var/log/freeradius/radius.log` |
| `RADIUS_IP` | IP сервера RADIUS | `192.168.13.10` |
| `RADIUS_SECRET` | RADIUS secret | `testing123` |
| `UAM_URL` | URL UAM для ChilliSpot | `http://example.com/cake3/rd_cake/...` |
| `TZ` | Часовий пояс | `Europe/Kyiv` |
| `WSPORT` | Порт WebSocket сервера | `8000` |
| `SSL` | Увімкнути HTTPS | `true` / `false` |
| `SSL_CERT_PATH` | Шлях до SSL сертифіката (всередині контейнера) | `/etc/nginx/crt/cert.pem` |
| `SSL_KEY_PATH` | Шлях до SSL ключа (всередині контейнера) | `/etc/nginx/crt/key.pem` |

> **Note:** SSL сертифікати (`cert.pem`, `key.pem`) розташовуються в `docker/radiusdesk-web/config/nginx/crt/`. Вони копіюються в контейнер під час збірки.

---

## Підготовка MariaDB

MariaDB використовує кастомний entrypoint, який змінює UID/GID для користувача `mysql` (за замовчуванням `999:999`).

Структура:

```
docker/radiusdesk-mariadb/
├── docker-compose.yml
├── Dockerfile
├── entrypoint.sh
└── data/
    ├── db_conf/                    # MySQL конфіги (монтуються в /etc/mysql/conf.d)
    │   └── disable_strict_mode.cnf
    ├── db_data/
    │   └── data/                   # Персистентні дані (/var/lib/mysql)
    └── db_startup/                 # SQL-скрипти при першому запуску
        ├── 00_db_priveleges.sql
        └── 01_full_template.sql
```

Створіть необхідні каталоги (якщо їх немає):

```bash
mkdir -p docker/radiusdesk-mariadb/data/db_data/data
```

Параметри БД задаються через `environment` у `docker-compose.yml`:

| Змінна | Опис |
|---|---|
| `NEW_UID` | UID для користувача mysql в контейнері (має збігатися з власником файлів на хості) |
| `NEW_GID` | GID для групи mysql |
| `MARIADB_USER` | Користувач БД |
| `MARIADB_DATABASE` | Назва БД |
| `MARIADB_PASSWORD` | Пароль користувача |

> **Примітка:** У `docker-compose.yml` container_name вказано як `rariusdesk-mariadb` — це може бути друкарська помилка. За потреби змініть на `radiusdesk-mariadb`.

---

## Docker network

Обидва сервіси спілкуються через спільну мережу `br-radiusdesk`. Створіть її перед запуском:

```bash
docker network create br-radiusdesk
```

> Якщо мережа вже існує, ця команда завершиться з помилкою — це нормально.

---

## SSL сертифікати (опціонально)

Якщо використовується HTTPS (`SSL=true`), покладіть файли сертифікатів у:

```
docker/radiusdesk-web/config/nginx/crt/
├── cert.pem
└── key.pem
```

Вони автоматично скопіюються в контейнер під час збірки Docker-образу.

Самопідписані сертифікати для тестування:

```bash
mkdir -p docker/radiusdesk-web/config/nginx/crt
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout docker/radiusdesk-web/config/nginx/crt/key.pem \
  -out docker/radiusdesk-web/config/nginx/crt/cert.pem \
  -subj "/CN=radiusdesk.local"
```

---

## Збірка та запуск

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

### Перегляд логів

```bash
docker compose logs -f
```

---

## Перевірка

1. **Статус контейнерів:**

   ```bash
   docker ps
   ```

   Мають бути запущені:
   - `radiusdesk-legacy` (або назва вашого контейнера)
   - `radiusdesk-mariadb` (або `rariusdesk-mariadb`)

2. **Відкрийте в браузері:**

   ```
   http://localhost
   ```

   Якщо налаштовано HTTPS:

   ```
   https://localhost
   ```

3. **Перевірте, чи працює FreeRADIUS:**

   ```bash
   docker exec radiusdesk-legacy radtest testuser testpass localhost 0 testing123
   ```

4. **Перевірте WebSocket сервер:**

   ```bash
   curl http://localhost:8000
   ```

---

## Зупинка

```bash
# Зупинити web
cd docker/radiusdesk-web && docker compose down

# Зупинити MariaDB
cd docker/radiusdesk-mariadb && docker compose down
```

Щоб зупинити з видаленням томів (обережно — це видалить дані БД):

```bash
docker compose down -v
```
