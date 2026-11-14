import { config } from "dotenv";
config();
import cluster from "node:cluster";
import os from "node:os";
import { server } from "./app";
import mongoose from "mongoose";
import env, { logConfigurationDiagnostics } from "./utils/envalid";
import cron from "node-cron";
import { syncNewsletterArticles } from "./utils/newsletterSync";

import { MongoMemoryServer } from 'mongodb-memory-server';

logConfigurationDiagnostics();

// Multi-core clustering support for production scalability
const isClusterMode = !env.DEV &&
  process.env.NODE_ENV === "production" &&
  process.env.DISABLE_CLUSTER !== "true";

if (cluster.isPrimary && isClusterMode) {
  const cpuCount = Math.min(os.cpus().length, 8); // Scale across available CPU cores (capped at 8 per instance)
  console.log(`[Cluster Primary ${process.pid}] Spawning ${cpuCount} worker processes for 100k concurrency...`);

  for (let i = 0; i < cpuCount; i++) {
    cluster.fork();
  }

  cluster.on("exit", (worker, code, signal) => {
    console.warn(`[Cluster Worker ${worker.process.pid}] Died (${signal || code}). Spawning replacement...`);
    cluster.fork();
  });

  // Run singleton cron tasks ONLY on the primary process
  (async () => {
    try {
      await syncNewsletterArticles();
      cron.schedule("0 */6 * * *", () => {
        console.log("Running scheduled newsletter sync on primary...");
        syncNewsletterArticles();
      });
    } catch (err) {
      console.error("Newsletter sync failed on primary:", err);
    }
  })();
} else {
  // Worker process or single-instance dev server
  (async () => {
    // Tune HTTP Keep-Alive for reverse proxy & CDN scalability (Cloudflare/Nginx/ALB)
    server.keepAliveTimeout = 65000;
    server.headersTimeout = 66000;

    // Start HTTP server FIRST so cloud hosts (Render/K8s/AWS) detect open port immediately
    server.listen(env.PORT, () => {
      console.log(`Server running at PORT ${env.PORT} (pid: ${process.pid})`);
    });

    try {
      let uri = env.MONGO_URI;
      if (uri.includes('localhost') || uri.includes('127.0.0.1')) {
        console.log('Starting MongoMemoryServer...');
        const mongoServer = await MongoMemoryServer.create();
        uri = mongoServer.getUri();
        console.log('MongoMemoryServer started at', uri);
      }

      // Connection pooling sized for high concurrency (>100k users with multiple instances)
      const maxPoolSize = parseInt(process.env.MONGO_MAX_POOL_SIZE || "100", 10);
      const minPoolSize = parseInt(process.env.MONGO_MIN_POOL_SIZE || "10", 10);

      await mongoose.connect(uri, {
        maxPoolSize,
        minPoolSize,
        retryWrites: true,
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
        socketTimeoutMS: 45000,
        maxIdleTimeMS: 30000,
      });
      console.log(`MongoDB connected successfully with pool size ${minPoolSize}-${maxPoolSize}`);

      // In non-clustered dev mode, run newsletter sync if not disabled
      if (!isClusterMode) {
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
      }
    } catch (err) {
      console.error("MongoDB connection error:", err);
      // Server stays running even if DB fails - endpoints will return 503
    }
  })();

  // Graceful shutdown handling
  const shutdown = (signal: string) => {
    console.log(`Received ${signal}. Shutting down worker ${process.pid}...`);
    server.close(async () => {
      try {
        await mongoose.connection.close(false);
      } catch (e) {
        // ignore
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

