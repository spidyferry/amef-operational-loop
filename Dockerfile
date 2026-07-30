FROM node:20.19.0-alpine3.20 AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci


FROM node:20.19.0-alpine3.20 AS build

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

RUN mkdir -p /app/public && \
    npx prisma generate && \
    npm run build


FROM node:20.19.0-alpine3.20 AS runtime

WORKDIR /app

ARG APP_VERSION=0.1.0
ARG RELEASE_BASELINE=unapproved

LABEL org.opencontainers.image.title="ParkEase AMEF" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${RELEASE_BASELINE}"

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 --ingroup nodejs nextjs && \
    apk add --no-cache postgresql-client curl openssl

COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public

# Prisma CLI, seed runtime, and worker dependencies are retained intentionally.
COPY --from=build --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=build --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=build --chown=nextjs:nodejs /app/src ./src
COPY --from=build --chown=nextjs:nodejs /app/tsconfig.json ./tsconfig.json
COPY --from=build --chown=nextjs:nodejs /app/package.json ./package.json

COPY --from=build --chown=nextjs:nodejs /app/scripts/startup.sh ./scripts/startup.sh
COPY --from=build --chown=nextjs:nodejs /app/scripts/worker-startup.sh ./scripts/worker-startup.sh
COPY --from=build --chown=nextjs:nodejs /app/scripts ./scripts

RUN sed -i 's/\r$//' ./scripts/startup.sh ./scripts/worker-startup.sh && \
    chmod +x ./scripts/startup.sh ./scripts/worker-startup.sh && \
    test -f /app/src/modules/identity/application/password.ts && \
    test -f /app/src/modules/identity/domain/permissions.ts

USER nextjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=5 \
  CMD curl -f http://localhost:3000/api/health/live || exit 1

CMD ["./scripts/startup.sh"]
