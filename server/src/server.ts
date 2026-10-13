import { config } from "dotenv";
config();
import { server } from "./app";
import mongoose from "mongoose";
import env, { logConfigurationDiagnostics } from "./utils/envalid";
import cron from "node-cron";
import { syncNewsletterArticles } from "./utils/newsletterSync";

import { MongoMemoryServer } from 'mongodb-memory-server';

logConfigurationDiagnostics();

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

    // This opt-out applies only to development; production keeps both syncs.
    const disableNewsletterSync = env.DEV &&
      process.env.NODE_ENV !== "production" &&
      process.env.DEV_DISABLE_NEWSLETTER_SYNC === "true";

    if (disableNewsletterSync) {
      console.log("Newsletter sync disabled for local development.");
    } else {
      await syncNewsletterArticles();
      cron.schedule("0 */6 * * *", () => {
        console.log("Running scheduled newsletter sync...");
        syncNewsletterArticles();
      });
    }
  } catch (err) {
    console.error("MongoDB connection error:", err);
    // Server stays running even if DB fails - endpoints will return 503
  }
})();

