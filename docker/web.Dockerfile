FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace=@codearena/shared --workspace=@codearena/web --include-workspace-root
COPY packages/shared ./packages/shared
COPY apps/web ./apps/web
RUN npm run build --workspace=@codearena/shared && npm run build --workspace=@codearena/web

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared ./packages/shared
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/apps/web/package.json ./apps/web/
COPY --from=builder /app/apps/web/next.config.ts ./apps/web/
EXPOSE 3000
CMD ["npm", "run", "start", "--workspace=@codearena/web"]
