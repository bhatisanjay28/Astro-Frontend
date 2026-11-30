# Astro-Frontend — Vyotish-Astro website (Astro 5)
# (Cloudflare production deploy happens via the Cloudflare build pipeline;
#  this image is local parity only — DECISIONS.md D2.)

FROM oven/bun:1.4.4 AS bun
FROM node:22-bookworm-slim
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

ENV PREVIEW_HOST=0.0.0.0
ENV PREVIEW_PORT=80
EXPOSE 80
CMD ["bun", "run", "preview"]
