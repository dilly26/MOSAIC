FROM node:26.13.1-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY src src
COPY web web
COPY scripts scripts
COPY tests tests
COPY tsconfig.json playwright.config.ts ./
RUN npm run build && npm prune --omit=dev
FROM node:26.13.1-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends fonts-dejavu-core && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY --from=build /app/web/out web/out
COPY package.json .
COPY src/server src/server
COPY src/lib src/lib
COPY migrations migrations
COPY public public
RUN mkdir /app/data && chown node:node /app/data
USER node
VOLUME /app/data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1))"
CMD ["node","src/server/main.ts"]
