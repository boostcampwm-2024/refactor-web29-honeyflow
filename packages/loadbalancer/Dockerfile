FROM node:24-alpine AS production

WORKDIR /app

RUN npm install -g pnpm@11.7.0
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/loadbalancer/package.json packages/loadbalancer/
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter loadbalancer...

COPY packages/loadbalancer packages/loadbalancer

WORKDIR /app/packages/loadbalancer

ENV NODE_ENV=production
EXPOSE 4242

CMD ["node", "src/main.ts"]
