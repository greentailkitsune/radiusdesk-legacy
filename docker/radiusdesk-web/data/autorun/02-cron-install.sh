#!/bin/bash
# Install all cron configs from /opt/temp/cron.d into /etc/cron.d with root
# ownership and mode 644 (cron refuses non-root-owned or group/other-writable files).
# A state file (.rd_crond_state, ignored by cron) tracks managed basenames so
# configs removed from the source directory are also removed from /etc/cron.d.

SRC="/opt/temp/cron.d"
DST="/etc/cron.d"
STATE="$DST/.rd_crond_state"

if [ ! -d "$SRC" ]; then
    echo "cron config dir not found at $SRC, skipping"
    exit 0
fi

# Remove previously installed files that are no longer present in the source
if [ -f "$STATE" ]; then
    while IFS= read -r b; do
        [ -n "$b" ] || continue
        if [ ! -f "$SRC/$b" ]; then
            rm -f "$DST/$b"
            echo "Removed stale $DST/$b"
        fi
    done < "$STATE"
fi

# Install current source files and rebuild the state
: > "$STATE"
for f in "$SRC"/*; do
    b=$(basename "$f")
    case "$b" in
        .*|*.dpkg-*|_*) continue ;;
    esac
    [ -f "$f" ] || continue

    echo "$b" >> "$STATE"
    rm -f "$DST/$b"
    cat "$f" > "$DST/$b"
    chown root:root "$DST/$b"
    chmod 644 "$DST/$b"
    echo "Installed $f -> $DST/$b ($(stat -c '%U:%G %a' "$DST/$b"))"
done

exit 0