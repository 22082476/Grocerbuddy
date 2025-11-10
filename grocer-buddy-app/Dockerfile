FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
RUN apk add --no-cache bash gettext dos2unix
COPY --from=build /app/build /usr/share/nginx/html
COPY --from=build /app/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh && dos2unix /entrypoint.sh
WORKDIR / 
EXPOSE 80
ENTRYPOINT ["/entrypoint.sh" ]