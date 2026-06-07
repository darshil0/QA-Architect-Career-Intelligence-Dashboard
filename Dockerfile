# PROD RUNTIME DOCKERFILE FOR QA ARCHITECT CAREER INTELLIGENCE NODE

# Stage 1: Build Phase
FROM node:22-alpine AS builder
WORKDIR /app

# Install build dependencies
COPY package*.json ./
RUN npm ci

# Copy full-stack application assets
COPY . .

# Build Vite client and bundle the server.ts entry point via esbuild
RUN npm run build

# Stage 2: Minimalist Release Runner
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy compiled resources and packed CJS server
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist

# Install production-only dependencies
RUN npm ci --only=production

# Expose server entry hook port
EXPOSE 3000

# Start server node
CMD ["npm", "run", "start"]
