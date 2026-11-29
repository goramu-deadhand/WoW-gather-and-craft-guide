FROM node:22-slim

WORKDIR /app

COPY --chown=node:node . .

USER node

EXPOSE 8031

CMD ["node", "serve.cjs"]
