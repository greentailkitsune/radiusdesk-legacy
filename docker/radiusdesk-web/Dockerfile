FROM debian:13.6

# Start with Ubuntu 22.04, then install PHP, Nginx, FreeRADIUS, NodeJS, and Supervisor

# Arguments we can take
ARG radiusdesk_volume

## Install all software required
RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive TZ="Europe/Kyiv" apt-get -y install tzdata locales && \
    sed -i -E '/^(# )?(en_US\.UTF-8 UTF-8|uk_UA\.UTF-8 UTF-8|ru_UA\.UTF-8 UTF-8|ru_RU\.UTF-8 UTF-8)/s/^# *//' /etc/locale.gen && locale-gen
#language-pack-en-base


## Setup environment variables
#ENV LANG=uk_UA.UTF-8
#ENV LANGUAGE=uk_UA.UTF-8
#ENV LC_LANG=uk_UA.UTF-8
#ENV LC_ALL=uk_UA.UTF-8
ENV LANG=en_US.UTF-8
ENV LANGUAGE=en_US:en
ENV LC_LANG=en_US.UTF-8
ENV LC_ALL=en_US.UTF-8

RUN apt-get install -y sudo supervisor bash-completion telnet nano iputils-ping cron fping unzip curl wget

# Install NodeJS
RUN apt-get install -y dirmngr apt-transport-https lsb-release ca-certificates && \
    curl -sL https://deb.nodesource.com/setup_22.x | bash - && \
    apt-get install -y nodejs

# Install PHP 7.2
RUN wget -O /etc/apt/trusted.gpg.d/php.gpg https://packages.sury.org/php/apt.gpg && \
echo "deb https://packages.sury.org/php/ $(lsb_release -sc) main" > /etc/apt/sources.list.d/php.list && \
    apt-get update && \
    apt-get install -y php7.2 php7.2-fpm php7.2-curl \
        php7.2-dom php7.2-gd php7.2-intl php7.2-mbstring php7.2-mysqli php7.2-mysqlnd php7.2-zip && \
    phpenmod pdo_mysql && \
    mkdir -p /run/php && \
    mkdir -p /var/log/php-fpm && \
    ln -s /usr/sbin/php-fpm7.2 /usr/sbin/php-fpm

# Install Composer for PHP dependency management
RUN php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');" \
    && php composer-setup.php --install-dir=/usr/local/bin --filename=composer \
    && php -r "unlink('composer-setup.php');"

# Install Nginx
RUN apt-get -y install nginx
RUN rm -rf /usr/share/nginx/html && \
    ln -s /var/www /usr/share/nginx/html

# Install FreeRADIUS
RUN apt-get -y install libdatetime-perl moreutils freeradius freeradius-mysql freeradius-ldap

# Add www-data to sudoers for cron scripts
RUN echo "www-data ALL = NOPASSWD:/usr/share/nginx/html/cake2/rd_cake/Setup/Scripts/radmin_wrapper.pl" >> /etc/sudoers

## Configure FreeRADIUS
COPY ./config/freeradius/3.0/ /etc/freeradius/3.0
RUN mkdir -p /var/run/freeradius && \
    chown freerad:freerad /var/run/freeradius

# Supervisor - allows multiple processes to be started with a single process
RUN sed -i 's/^\(\[supervisord\]\)$/\1\nnodaemon=true/' /etc/supervisor/supervisord.conf
COPY ./config/supervisor/services.conf /etc/supervisor/conf.d/services.conf

# Copy PHP settings
COPY ./config/php/php.ini /etc/php/7.2/cli/php.ini
COPY ./config/php/php.ini /etc/php/7.2/fpm/php.ini
COPY ./config/php/fpm.conf /etc/php/7.2/fpm/php-fpm.conf

## Cleanup
RUN rm -rf /var/lib/apt/lists/*

# Entrypoint - runs when container starts
RUN mkdir -p /usr/local/bin/autorun && chmod 775 /usr/local/bin/autorun
COPY ./config/init.d /usr/local/bin/init.d
RUN chmod +x /usr/local/bin/init.d/*
COPY ./entrypoint.sh /usr/local/bin/custom-entrypoint.sh
RUN chmod +x /usr/local/bin/custom-entrypoint.sh
ENTRYPOINT ["/usr/local/bin/custom-entrypoint.sh"]
#ENTRYPOINT /usr/bin/supervisord -c /etc/supervisor/supervisord.conf

EXPOSE 80/tcp
EXPOSE 443/tcp
EXPOSE 8000/tcp
EXPOSE 9001/tcp
EXPOSE 1812/udp
EXPOSE 1813/udp

#CMD ["supervisord", "-c", "/etc/supervisord.conf"]
