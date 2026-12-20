FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/judge-worker/package.json apps/judge-worker/
COPY prisma ./prisma/
RUN npm ci --workspace=@codearena/shared --workspace=@codearena/judge-worker --include-workspace-root
COPY packages/shared ./packages/shared
COPY apps/judge-worker ./apps/judge-worker
RUN npx prisma generate --schema=prisma/schema.prisma
RUN npm run build --workspace=@codearena/shared && npm run build --workspace=@codearena/judge-worker

FROM node:22-alpine AS runner
WORKDIR /app
RUN apk add --no-cache docker-cli
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/shared/package.json ./packages/shared/
COPY --from=builder /app/apps/judge-worker/dist ./apps/judge-worker/dist
COPY --from=builder /app/apps/judge-worker/package.json ./apps/judge-worker/
COPY --from=builder /app/prisma ./prisma
CMD ["node", "apps/judge-worker/dist/main.js"]
