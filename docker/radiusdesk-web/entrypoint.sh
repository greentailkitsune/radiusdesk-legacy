#!/bin/bash
set -e

echo "Running as: $(id)"

# Визначаємо цільові ID: беремо з оточення або ставимо 33 (www-data default uid/gid)
TARGET_USER=${OWNER_USER:-www-data}
TARGET_UID=${NEW_UID:-33}
TARGET_GID=${NEW_GID:-33}

echo "Ensuring $TARGET_USER user has UID:$TARGET_UID and GID:$TARGET_GID"

if [ "$(id -g "$TARGET_USER")" -ne "$TARGET_GID" ]; then
    groupmod -g "$TARGET_GID" "$TARGET_USER" || echo "GID $TARGET_GID already in use or error"
fi

if [ "$(id -u "$TARGET_USER")" -ne "$TARGET_UID" ]; then
    usermod -u "$TARGET_UID" "$TARGET_USER" || echo "UID $TARGET_UID already in use or error"
fi

chown -R "$TARGET_USER:$TARGET_USER" /usr/local/bin/autorun 2>/dev/null || true

INIT_DIR="/usr/local/bin/init.d"

if [ -d "$INIT_DIR" ]; then
    for f in "$INIT_DIR"/*.sh; do
        if [ -x "$f" ]; then
            echo "Running init script: $f"
            . "$f"
        fi
    done
fi

AUTORUN_DIR="/usr/local/bin/autorun"

if [ -d "$AUTORUN_DIR" ]; then
    for f in "$AUTORUN_DIR"/*.sh; do
        if [ -x "$f" ]; then
            echo "Running autorun script: $f"
            "$f"
        fi
    done
fi

# Передаємо керування оригінальному скрипту
#exec /usr/bin/supervisord -c /etc/supervisor/supervisord.conf "$@"
exec bash -c "set -a; [ -f /var/www/.env ] && . /var/www/.env; set +a; exec /usr/bin/supervisord -c /etc/supervisor/supervisord.conf $@"
