# ============================================================
# Dokploy Deployment Dockerfile for Telar Platform
# Multi-stage build for Vite + React Single Page Application
# ============================================================

# Stage 1: Build Frontend
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code and build dist
COPY . .
RUN npm run build

# Stage 2: Serve Frontend & Express API Server with Node.js
FROM node:20-alpine AS runner
WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.js ./server.js

EXPOSE 80
ENV PORT=80
CMD ["node", "server.js"]
