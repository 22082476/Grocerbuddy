#!/bin/sh
set -e

if [ -f /usr/share/nginx/html/env.template.js ]; then
    echo "Injecting environment variables..."
    envsubst < /usr/share/nginx/html/env.template.js > /usr/share/nginx/html/env.js
fi

exec nginx -g 'daemon off;'
