# ─── Сборка ────────────────────────────────────────────────────────────────
FROM node:25-slim AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig*.json ./
COPY src ./src
RUN npm run build

# ─── Рантайм ───────────────────────────────────────────────────────────────
FROM node:25-slim
WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

# Каталог логов должен быть писаемым непривилегированным пользователем
RUN mkdir -p /app/logs && chown -R node:node /app/logs
USER node

CMD ["node", "dist/index.js"]