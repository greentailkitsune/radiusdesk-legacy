#!/bin/bash

ENV_FILE="/var/www/.env"
MOD_ENABLED="/etc/freeradius/3.0/mods-enabled/ldap"
MOD_AVAILABLE="../mods-available/ldap"

# Покращений регулярний вираз:
# ^[[:blank:]]*  - дозволяє будь-яку кількість пробілів або табів на початку
# (?!#)          - (логічно) ми шукаємо рядок, де першим символом НЕ є #
# LDAP_CLI=true  - шукаємо точний збіг значення
if grep -qE "^[[:blank:]]*LDAP_CLI=true" "$ENV_FILE" 2>/dev/null; then
    
    # Створюємо лінк, якщо його ще немає
    if [ ! -L "$MOD_ENABLED" ]; then
        ln -s "$MOD_AVAILABLE" "$MOD_ENABLED"
        echo "LDAP enabled (symlink created)"
    fi

else
    # Видаляємо лінк, якщо він існує (бо в .env false, коментар або файлу немає)
    if [ -L "$MOD_ENABLED" ]; then
        rm "$MOD_ENABLED"
        echo "LDAP disabled (symlink removed)"
    fi
fi

