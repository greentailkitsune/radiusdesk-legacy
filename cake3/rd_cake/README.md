# RadiusDesk CakePHP 3 Application

Веб-застосунок для керування RADIUS-сервером на базі **CakePHP 3.4.7**.

## Структура

```
rd_cake/
├── src/              → Application code (Controllers, Models, Components, View, Shell)
│   ├── Controller/   → 20 controllers + 12 components
│   ├── Model/        → 48 Table classes + 7 Entity classes
│   ├── Template/     → View templates (CTP files)
│   ├── View/         → Custom View classes
│   └── Lib/rdpdf/    → Custom PDF library (voucher/label generation)
├── config/           → Application configuration
├── webroot/          → Public files (entry point, CSS, JS, images)
├── bin/              → CakePHP CLI
├── tests/            → Test suite
├── setup/            → Setup scripts (migrations, etc.)
├── tmp/              → Cache and temporary files
├── logs/             → Application logs
└── composer.json     → PHP dependencies
```

## Вимоги

- Docker & Docker Compose (рекомендовано)
- PHP 7.2+
- MySQL / MariaDB (окремий контейнер, hostname: `rdmariadb`)
- Freeradius 3.0 (в тому ж Docker-контейнері)
- Composer

## Швидкий старт (Docker)

Проект призначений для запуску в Docker-контейнері з образом `radiusdesk-legacy`:

```bash
# 1. Переконайтесь, що мережа існує
docker network create br-radiusdesk

# 2. Зберіть та запустіть контейнер (з кореня проекту rdtest-web)
docker compose build
docker compose up -d

# 3. Встановіть PHP-залежності всередині контейнера
docker exec -it radiusdesk-legacy bash

cd /var/www/cake3/rd_cake
composer install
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

Змінні оточення завантажуються автоматично через `entrypoint.sh` з файлу `/var/www/.env`.

## Важливі файли конфігурації

| Файл | Призначення |
|---|---|
| `config/app.php` | Основна конфігурація (БД, кеш, логування, безпека) |
| `config/bootstrap.php` | Завантаження плагінів та ініціалізація |
| `config/routes.php` | Маршрутизація URL |
| `config/RadiusDesk.php` | Налаштування RadiusDesk (типи NAS, Freeradius, social media) |
| `config/MESHdesk.php` | Налаштування MESH-мережі |
| `config/DynamicLogin.php` | Налаштування динамічного логіну |
| `config/Vouchers.php` | Налаштування ваучерів |
| `config/ApProfiles.php` | Налаштування профілів точок доступу |

## Dependency management

Залежності керуються через Composer:

```json
"require": {
    "cakephp/cakephp": "3.4.*",
    "mobiledetect/mobiledetectlib": "2.*",
    "cakephp/migrations": "~1.0",
    "cakephp/acl": "^0.2.2",
    "tecnickcom/tcpdf": "^6.2",
    "hybridauth/hybridauth" : "~3.0"
}
```

Кастомна бібліотека для генерації PDF-документів (`LabelPdf`, `VoucherPdf`) знаходиться в `src/Lib/rdpdf/rdpdf.php`.

## Нотатки

- CakePHP — MIT license (https://github.com/cakephp/cakephp)
- `cakephp-3-4-7/` — reference: оригінальний скелетон CakePHP 3.4.7 з репозиторію
