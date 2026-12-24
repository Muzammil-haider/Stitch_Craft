FROM node:20-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-bookworm-slim AS builder
WORKDIR /app
ENV DATABASE_URL="file:./dev.db"
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-bookworm-slim AS runner
ENV NODE_ENV=production
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN groupadd --system --gid 1001 appgroup && useradd --system --uid 1001 --gid appgroup appuser
COPY --from=builder --chown=appuser:appgroup /app ./
RUN mkdir -p /app/prisma /app/storage/artwork /app/storage/backups /app/public/uploads && chown -R appuser:appgroup /app/prisma /app/storage /app/public/uploads
USER appuser
EXPOSE 3000
CMD ["sh","-c","npx prisma migrate deploy && npm run db:seed && npm run start"]
