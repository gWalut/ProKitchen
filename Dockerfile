FROM node:22.20.0-bookworm-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY Back/package*.json Back/download-fonts.js ./Back/
COPY Back/fonts ./Back/fonts
RUN npm ci --prefix Back --no-audit --no-fund
COPY Front/package*.json ./Front/
RUN npm ci --prefix Front --no-audit --no-fund
COPY . .
RUN mkdir -p /app/Back/data /app/Back/logs
ENV DB_TYPE=sqlite DB_PATH=/app/Back/data/kitchen.sqlite HOST=0.0.0.0 PORT=3000
CMD ["sh", "-c", "npm --prefix Back run migrate && exec npm --prefix Back start"]

FROM base AS frontend-build
RUN npm --prefix Front run build

FROM nginx:alpine AS frontend
COPY --from=frontend-build /app/Front/dist /usr/share/nginx/html
COPY Front/nginx.conf /etc/nginx/conf.d/default.conf
