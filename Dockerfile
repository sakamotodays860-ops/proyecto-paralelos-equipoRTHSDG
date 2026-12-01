FROM node:22-bookworm-slim AS frontend-build

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:22-bookworm-slim AS backend-build

RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential cmake \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY backend/ ./backend/
RUN cmake -S backend -B backend/build \
      -DCMAKE_BUILD_TYPE=Release \
      -DBUILD_TESTING=OFF \
    && cmake --build backend/build --target neon_rush_api --parallel 2

FROM node:22-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY backend/service/package.json backend/service/package-lock.json ./backend/service/
RUN npm --prefix backend/service ci --omit=dev
COPY backend/service/ ./backend/service/
COPY --from=backend-build /app/backend/build/neon_rush_api ./backend/build/neon_rush_api
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

USER node
CMD ["node", "backend/service/server.mjs"]
