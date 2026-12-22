FROM node:24-alpine AS production

WORKDIR /app

RUN npm install -g pnpm@11.7.0
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY packages/api/package.json packages/api/
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter api...

COPY packages/shared packages/shared
COPY packages/database packages/database
COPY packages/api packages/api

WORKDIR /app/packages/api

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/main.ts"]
