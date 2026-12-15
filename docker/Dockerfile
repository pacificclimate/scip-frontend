# Build from the repository root with -f docker/Dockerfile.
# Mount deployment settings over /usr/share/nginx/html/config.js at runtime.
FROM node:24-bookworm AS build

WORKDIR /app
# Enforce the build toolchain required by package.json.
RUN chown node:node /app && \
    npm install --global npm@12 && \
    test "$(node --version | cut -d. -f1)" = "v24" && \
    test "$(npm --version | cut -d. -f1)" = "12"

# Cache dependencies independently of application source changes.
COPY --chown=node:node .npmrc package.json package-lock.json ./
USER node
RUN npm ci
COPY --chown=node:node . .

ARG REACT_APP_VERSION
RUN npm run build

FROM nginx/nginx-unprivileged:1.30.9-alpine-slim@sha256:2f4941bde3c236817a85477f838e0a327cca4f221a20d01bcd49d5b34153636f AS runtime

USER root
RUN apk upgrade --no-cache busybox busybox-binsh ssl_client zlib

COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/frontend.conf /etc/nginx/conf.d/default.conf

USER nginx
EXPOSE 3000
