# ---- Base image ----
FROM node:18-alpine AS base

WORKDIR .

# Copy package.json and lock file first (for caching)
COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3000