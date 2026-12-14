FROM node:20-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

WORKDIR /app/backend
RUN npm install
RUN npx prisma generate
RUN npm run build

FROM node:20-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=build /app/package*.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/backend ./backend

WORKDIR /app/backend
RUN npm install --omit=dev

EXPOSE 3000

CMD ["sh", "-c", "npx prisma db push --schema prisma/schema.prisma --skip-generate && node dist/app.js"]
