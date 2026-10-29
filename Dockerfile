# Image produksi website BIOSOIL (Next.js standalone + Payload).
# Target:
#   runner — server website + admin (dipakai service `app` di docker-compose.prod.yml)
#   tools  — kode lengkap untuk `pnpm seed` (service `tools`)
FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat
ENV NEXT_TELEMETRY_DISABLED=1 COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable pnpm
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM deps AS tools
COPY . .
CMD ["pnpm", "seed"]

FROM deps AS builder
COPY . .
# NEXT_PUBLIC_* ditanam ke kode saat build → harus diberikan di sini (lihat docker-compose.prod.yml).
ARG NEXT_PUBLIC_SERVER_URL
ARG NEXT_PUBLIC_PLAUSIBLE_DOMAIN=""
ARG NEXT_PUBLIC_PLAUSIBLE_SRC="https://plausible.io/js/script.js"
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY=""
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL \
    NEXT_PUBLIC_PLAUSIBLE_DOMAIN=$NEXT_PUBLIC_PLAUSIBLE_DOMAIN \
    NEXT_PUBLIC_PLAUSIBLE_SRC=$NEXT_PUBLIC_PLAUSIBLE_SRC \
    NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
# Nilai sementara hanya agar `next build` bisa memuat config Payload (tidak terhubung ke database).
# Nilai asli diberikan saat container berjalan; image runner tidak membawa nilai ini.
RUN PAYLOAD_SECRET=build-time-placeholder-not-used-at-runtime \
    DATABASE_URL=postgres://build:build@127.0.0.1:5432/build \
    pnpm run build

FROM base AS runner
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Folder upload (dipasang sebagai volume): foto Media & lampiran PDF legal (privat).
RUN mkdir -p media legal-files && chown nextjs:nodejs media legal-files
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
