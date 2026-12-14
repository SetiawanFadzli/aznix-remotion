FROM node:22-bookworm-slim

# Install dependencies required by Remotion Headless Chromium, Three.js WebGL, and FFmpeg
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    ffmpeg \
    python3 \
    fonts-liberation \
    fonts-noto-color-emoji \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libcairo2 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libegl1 \
    libgbm1 \
    libgl1 \
    libgles2 \
    libnspr4 \
    libnss3 \
    libpango-1.0-0 \
    libx11-xcb1 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxkbcommon0 \
    libxrandr2 \
    libxshmfence1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package manifests first for better Docker layer caching
COPY package.json package-lock.json ./

RUN npm ci

# Copy application source
COPY . .

# Build Next.js production bundle
ENV NODE_ENV=production
RUN npm run build

# Pre-download Remotion browser binary so first render is fast
RUN npx remotion browser ensure || true

# Ensure writable directories for non-root UID 1000 (required by Hugging Face Spaces)
RUN mkdir -p /app/public/renders && \
    chown -R 1000:1000 /app

USER 1000

ENV PORT=7860
EXPOSE 7860

CMD ["sh", "-c", "npx next start -p ${PORT:-7860} -H 0.0.0.0"]
