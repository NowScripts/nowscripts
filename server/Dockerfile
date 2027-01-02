# Stage 1: Build the Node App
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Run the App
FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/nowdev-card ./nowdev-card
COPY --from=build /app/package*.json ./
RUN npm install --only=production
EXPOSE 5000
CMD ["node", "--max-old-space-size=320", "dist/server.js"]
