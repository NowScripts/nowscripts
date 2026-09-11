import { config } from "dotenv";
config();
import { server } from "./app";
import mongoose from "mongoose";
import env from "./utils/envalid";
import cron from "node-cron";
import { syncNewsletterArticles } from "./utils/newsletterSync";

import { MongoMemoryServer } from 'mongodb-memory-server';

(async () => {
  // Start HTTP server FIRST so Render detects the open port immediately
  server.listen(env.PORT, () => {
    console.log("Server running at PORT:", env.PORT);
  });

  try {
    let uri = env.MONGO_URI;
    if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
      console.log('Starting MongoMemoryServer...');
      const mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
      console.log('MongoMemoryServer started at', uri);
    }

    await mongoose.connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 1,
      retryWrites: true,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    console.log("MongoDB connected successfully");

    // Initial sync on startup
    await syncNewsletterArticles();

    // Schedule sync every 6 hours
    cron.schedule("0 */6 * * *", () => {
      console.log("Running scheduled newsletter sync...");
      syncNewsletterArticles();
    });
  } catch (err) {
    console.error("MongoDB connection error:", err);
    // Server stays running even if DB fails - endpoints will return 503
  }
})();

