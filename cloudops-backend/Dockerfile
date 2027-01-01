FROM node:22-alpine AS base
WORKDIR /app

# All dependencies (postinstall runs `prisma generate`, so the schema is needed first)
FROM base AS deps
RUN apk add --no-cache openssl
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

# Compile. This stage also runs the migrations and the seed.
FROM deps AS build
COPY . .
RUN npm run build

# Runtime dependencies only
FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

FROM base AS runner
ENV NODE_ENV=production
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]
