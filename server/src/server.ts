import { config } from "dotenv";
config();
import { server } from "./app";
import mongoose from "mongoose";
import env, { logConfigurationDiagnostics } from "./utils/envalid";
import cron from "node-cron";
import { syncNewsletterArticles } from "./utils/newsletterSync";

logConfigurationDiagnostics();

// Run a single Node process per instance.
//
// The previous cluster mode forked up to min(os.cpus().length, 8) workers, and the
// primary also imported the full Express/Mongoose/Socket.IO app. On a small Render
// instance that meant 9 copies of the whole server (each with its own Mongo pool,
// Socket.IO state and caches), which exceeded the instance memory limit and caused
// automatic restarts. Node's event loop handles this I/O-bound workload well, so one
// process is both safer and sufficient.
const disableNewsletterSync =
  env.DEV &&
  process.env.NODE_ENV !== "production" &&
  process.env.DEV_DISABLE_NEWSLETTER_SYNC === "true";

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
    if (uri.includes("localhost") || uri.includes("127.0.0.1")) {
      console.log("Starting MongoMemoryServer...");
      // Loaded only for local development so production never pays its startup memory cost.
      const { MongoMemoryServer } = await import("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
      console.log("MongoMemoryServer started at", uri);
    }

    // Keep the pool right-sized for a small single-process instance. A pool of 100
    // connections per worker multiplied by the old cluster workers also risked
    // exhausting hosted MongoDB connection limits.
    const maxPoolSize = parseInt(process.env.MONGO_MAX_POOL_SIZE || "20", 10);
    const minPoolSize = parseInt(process.env.MONGO_MIN_POOL_SIZE || "2", 10);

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

// Graceful shutdown handling
const shutdown = (signal: string) => {
  console.log(`Received ${signal}. Shutting down server ${process.pid}...`);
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
