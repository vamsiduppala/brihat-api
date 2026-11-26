# Works on Render (free web service) and Hugging Face Spaces. Render injects PORT=10000;
# Spaces expect 7860. Runs as the non-root `node` user (UID 1000).
# Node 24: node:sqlite is unflagged there (it needs a flag on early 22.x).
FROM node:24-slim

ENV NODE_ENV=production \
    PORT=7860 \
    AURA_DB_PATH=/tmp/aura/aura.db \
    AI_CACHE_DIR=/tmp/aura/models \
    npm_config_update_notifier=false

WORKDIR /app
RUN chown node:node /app
USER node

# Dependencies first so code edits don't reinstall them. Every workspace's package.json must
# exist before `npm ci`. Dev dependencies are kept on purpose: the server runs through `tsx`.
COPY --chown=node:node package.json package-lock.json ./
COPY --chown=node:node packages ./packages
COPY --chown=node:node apps/api/package.json ./apps/api/package.json
RUN npm ci --include=dev --no-audit --no-fund

COPY --chown=node:node . .

# Node runs the TypeScript directly through the tsx loader. Skipping `npm start` saves two
# extra processes (~90 MB), which matters on a 512 MB free instance.
WORKDIR /app/apps/api
EXPOSE 7860
CMD ["node", "--max-old-space-size=384", "--import", "tsx", "src/server.ts"]
