#!/bin/bash
set -e

echo "Running as: $(id)"

# Визначаємо цільові ID: беремо з оточення або ставимо 999
TARGET_UID=${NEW_UID:-999}
TARGET_GID=${NEW_GID:-999}

echo "Ensuring mysql user has UID:$TARGET_UID and GID:$TARGET_GID"

# Змінюємо GID, якщо він відрізняється від поточного
if [ "$(id -g mysql)" -ne "$TARGET_GID" ]; then
    groupmod -g "$TARGET_GID" mysql || echo "GID $TARGET_GID already in use or error"
fi

# Змінюємо UID, якщо він відрізняється від поточного
if [ "$(id -u mysql)" -ne "$TARGET_UID" ]; then
    usermod -u "$TARGET_UID" mysql || echo "UID $TARGET_UID already in use or error"
fi

# Швидка перевірка прав на папку даних
# Виконуємо chown тільки якщо власник не збігається, щоб не гальмувати старт
CURRENT_OWNER=$(stat -c '%u:%g' /var/lib/mysql)
if [ "$CURRENT_OWNER" != "$TARGET_UID:$TARGET_GID" ]; then
    echo "Correcting permissions on /var/lib/mysql..."
    chown -R mysql:mysql /var/lib/mysql
fi

# Передаємо керування оригінальному скрипту MariaDB
exec /usr/local/bin/docker-entrypoint.sh "$@"
