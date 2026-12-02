FROM node:22-bookworm-slim

WORKDIR /app
ENV CI=1

COPY package.json package-lock.json ./
RUN npm ci

RUN npx playwright install --with-deps msedge \
    && apt-get update \
    && apt-get install -y --no-install-recommends xvfb \
    && rm -rf /var/lib/apt/lists/*

RUN apt-get update \
    && apt-get install -y --no-install-recommends xauth \
    && rm -rf /var/lib/apt/lists/*

COPY . .
RUN chmod +x scripts/run-playwright.sh

ENTRYPOINT ["./scripts/run-playwright.sh"]
