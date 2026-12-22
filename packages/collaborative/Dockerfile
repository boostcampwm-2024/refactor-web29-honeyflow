FROM node:24-alpine AS production

WORKDIR /app

RUN npm install -g pnpm@11.7.0
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY packages/collaborative/package.json packages/collaborative/
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter collaborative...

COPY packages/shared packages/shared
COPY packages/database packages/database
COPY packages/collaborative packages/collaborative

WORKDIR /app/packages/collaborative

ENV NODE_ENV=production
EXPOSE 9001 9002

CMD ["node", "src/main.ts"]
