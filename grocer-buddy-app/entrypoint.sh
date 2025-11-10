#!/bin/sh
set -e

cp -f /usr/share/nginx/html/index.html /tmp

if [ -n "$REACT_APP_API_BASE_URL" ]; then
sed -i -e "s|REPLACE_API_URI|$REACT_APP_API_BASE_URL|g" /tmp/index.html
fi

cat /tmp/index.html > /usr/share/nginx/html/index.html