FROM node:22-bookworm-slim

WORKDIR /app

COPY . .

RUN npm install

ARG NEXT_PUBLIC_API_URL=http://localhost:3000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build --workspace=@optionlens/web

ENV PORT=3001

EXPOSE 3001

CMD ["npm", "run", "start", "--workspace=@optionlens/web"]