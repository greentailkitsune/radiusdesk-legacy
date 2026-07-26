# RadiusDesk CakePHP 2 Application

Веб-застосунок для керування RADIUS-сервером на базі **CakePHP 2.10.24**.

## Структура

```
cake2/
├── composer.json              ← PHP dependency management
├── rd_cake/                   ← Application (виконує роль app/)
│   ├── Controller/            → 59 контролерів + 16 компонентів
│   ├── Model/                 → 95 моделей
│   ├── View/                  → Шаблони (Layouts, Elements, Emails)
│   ├── Config/                → database.php, core.php, bootstrap.php, routes.php
│   ├── Console/               → 14 Shell-команд + 7 Task
│   ├── Lib/                   → Кастомні бібліотеки (PDF генерація)
│   ├── Plugin/                → Плагіни (Opauth, GeoIp)
│   ├── webroot/               → Вхідна точка застосунку
│   └── Setup/                 → Cron, SQL міграції, Freeradius, скрипти
├── vendors/                   ← Composer залежності (генерується)
├── cakephp-2.10.24/           ← Reference: оригінальний CakePHP 2.10.24
└── .env.example               ← Шаблон змінних оточення
```

## Вимоги

- Docker & Docker Compose
- PHP 5.3+ (PHP 7.2 в Docker-образі)
- MySQL / MariaDB
- Composer (встановлюється в Docker-образ)

## Швидкий старт (Docker)

```bash
# З кореня проекту rdtest-web
docker compose -f docker-compose.cake3.yml build
docker compose -f docker-compose.cake3.yml up -d

# Встановлення залежностей
docker exec -it rd-cake3 bash
cd /var/www/cake2
composer install --no-dev
```

## Конфігурація

Скопіюйте `.env.example` в `/var/www/.env`:

```
DB_HOST=rdmariadb
DB_PORT=3306
DB_USER=rd
DB_PASS=rd
DB_NAME=rd
DEBUG=false
SECURITY_SALT=<your-random-salt>
```

### Важливі файли

| Файл | Призначення |
|---|---|
| `rd_cake/Config/database.php` | Підключення до бази даних (читає `DB_*` з оточення) |
| `rd_cake/Config/core.php` | Налаштування дебагу, безпеки, кешу |
| `rd_cake/Config/bootstrap.php` | Завантаження плагінів |
| `rd_cake/Config/routes.php` | Маршрутизація |
| `rd_cake/Config/RadiusDesk.php` | Налаштування RadiusDesk |
| `rd_cake/Config/MESHdesk.php` | Налаштування MESH-мережі |

## Dependency management

Залежності керуються через Composer (composer.json в корені `cake2/`):

- `cakephp/cakephp: ~2.10` — фреймворк CakePHP
- `tecnickcom/tcpdf: ^6.2` — генерація PDF

Кастомні PDF-класи (`VoucherPdf`, `LabelPdf`, `GenericPdf`) знаходяться в `rd_cake/Lib/`.

## Фреймворк

CakePHP 2.10.24 встановлюється через Composer в `vendors/cakephp/cakephp/`.
Вхідна точка `rd_cake/webroot/index.php` використовує `CAKE_CORE_INCLUDE_PATH` для підключення ядра.

`cakephp-2.10.24/` — reference-копія оригінального скелетону з репозиторію.
