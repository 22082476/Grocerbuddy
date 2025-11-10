FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
RUN apk add --no-cache bash gettext
COPY --from=build /app/build /usr/share/nginx/html
COPY --from=build /app/entrypoint.sh /entrypoint.sh
WORKDIR / 
RUN chmod +x entrypoint.sh
RUN dos2unix entrypoint.sh
EXPOSE 80
CMD ["./entrypoint.sh"]