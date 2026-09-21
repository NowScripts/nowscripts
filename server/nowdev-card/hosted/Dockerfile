FROM mcr.microsoft.com/playwright:v1.63.0-noble
WORKDIR /app
ENV NODE_ENV=production PLAYWRIGHT_BROWSERS_PATH=/ms-playwright PUPPETEER_SKIP_DOWNLOAD=true
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY nowdev-card ./nowdev-card
USER pwuser
EXPOSE 8080
CMD ["xvfb-run", "-a", "--server-args=-screen 0 1280x850x24 -nolisten tcp", "node", "nowdev-card/hosted/service.cjs"]
