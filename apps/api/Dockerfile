FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update \
    && apt-get install -y openssl \
    && rm -rf /var/lib/apt/lists/*

COPY . .

RUN npm install

RUN npm run build --workspace=@optionlens/engine

RUN npx prisma generate --schema apps/api/prisma/schema.prisma

RUN npm run build --workspace=@optionlens/api

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy --schema apps/api/prisma/schema.prisma && npm run start:prod --workspace=@optionlens/api"]