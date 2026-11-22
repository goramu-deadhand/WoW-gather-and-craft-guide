FROM node:22-slim

WORKDIR /app

COPY . .

EXPOSE 8031

CMD ["node", "serve.cjs"]
