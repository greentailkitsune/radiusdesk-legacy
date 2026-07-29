#!/bin/bash
set -e

export COMPOSER_NO_INTERACTION=1

run_as_www_data() {
    su -s /bin/bash -c 'set -e; '"$1" www-data
}

DEPS_OK=true
run_as_www_data 'test -d /var/www/cake2/rd_cake/vendor' || DEPS_OK=false
run_as_www_data 'test -d /var/www/cake3/rd_cake/vendor' || DEPS_OK=false
run_as_www_data 'test -d /var/www/ws/node_modules' || DEPS_OK=false

$DEPS_OK && echo "Dependencies already installed, skipping" && exit 0

echo "Installing cake2 dependencies..."
run_as_www_data 'cd /var/www/cake2/rd_cake && composer install --no-dev --no-interaction'

echo "Installing cake3 dependencies..."
run_as_www_data 'cd /var/www/cake3/rd_cake && composer install --no-interaction'

echo "Installing ws npm packages..."
run_as_www_data 'cd /var/www/ws && npm install --no-audit --no-fund'

echo "All dependencies installed"
