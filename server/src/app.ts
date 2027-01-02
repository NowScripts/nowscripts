import express from "express";
import env from "./utils/envalid";
import logger from "./middlewares/logger";

import postRouter from "./routers/post";
import authRouter from "./routers/auth";
import userRouter from "./routers/user";
import adminRouter from "./routers/admin";
import settingsRouter from "./routers/settings";
import searchRouter from "./routers/search";
import learnRouter from "./routers/learn";
import roadmapRouter from "./routes/roadmapRoutes";
import aiRoutes from "./routes/aiRoutes";
import interviewPdfImport from "./routes/interviewPdfImport";
import interviewUploadFile from "./routes/interviewUploadFile";
import newsletterRouter from "./routes/newsletterRoutes";
import certificateRouter from "./routes/certificateRoutes";
import interviewPrepProgressRouter from "./routes/interviewPrepProgressRoutes";
import interviewRouter from "./routers/interview";
import feedbackRouter from "./routers/feedback";
import copilotRouter from "./routes/copilot";
import globalSearchRouter from "./routers/globalSearch";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import morgan from "morgan";
import os from "os";
import mongoose from "mongoose";

import { performanceMonitor,
  getAverageResponseTime,
} from "./middlewares/performanceMonitor";
import { publicCache } from "./middlewares/cacheMiddleware";
import { errorHandler } from "./middlewares/errorHandler";
import requestId from "./middlewares/requestId";
import { cacheService } from "./utils/cache";

import { createServer } from "http";
import { Server } from "socket.io";
import User from "./models/user";
import { avatarUrl } from "./utils/avatarUrl";
import isAuthenticated from "./middlewares/auth";

const app = express();
const server = createServer(app);
app.set("trust proxy", process.env.NODE_ENV === "production" ? 1 : 0);

// Correlation ID for every request, so a reported failure can be traced in the logs.
// Runs first so the header is present even on early rejections.
app.use(requestId);

// Feature-specific tickets bypass request logging and never contain ServiceNow credentials.
app.use("/api/nowdev-card/hosted", require("../nowdev-card/hosted/tickets.cjs").createTicketHandler({
  authenticate: isAuthenticated,
}));

// Keep capture credentials out of shared body sanitizers and request logging.
// This feature uses the existing listener and is restricted to local development.
const nowDevCardCapture = require("../nowdev-card/router.cjs").createCapture({
  enabled: env.DEV && process.env.NODE_ENV !== "production",
});
app.use("/api/nowdev-card", nowDevCardCapture.handler);
server.once("close", () => { void nowDevCardCapture.close(); });

const allowedOrigins = [
  "https://nowscripts.in",
  "https://www.nowscripts.in",
  "https://nowscripts.vercel.app",
  env.CLIENT_URL,
  "http://localhost:5173",
];

const isProd = !env.DEV;

if (isProd) {
  app.use(logger);
}

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(helmet());
app.use(
  compression({
    level: 6,
    threshold: 1024,
    filter: (req, res) => {
      if (req.headers["x-no-compression"]) return false;
      return compression.filter(req, res);
    },
  })
);
app.use(performanceMonitor);
// Authenticate before reading PDF bytes; never run binary data through JSON sanitizers.
app.use('/api/ai/interview/bank/import-pdf', interviewPdfImport);
app.use('/api/ai/interview/uploads/file', interviewUploadFile);
app.use('/api/ai/interview', express.json({ limit: '180kb' }));
// Profile avatars are sent as base64 data URLs (client caps files at 5 MB, ~6.7 MB
// encoded). Keeping the generic JSON limit at 10 MB prevents a single large request
// from consuming tens of megabytes of process memory.
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(mongoSanitize());
app.use(xss());
app.use(morgan(isProd ? "combined" : "dev"));

declare global {
  namespace Express {
    interface Request {
      userId: string;
      /** Correlation ID assigned by the requestId middleware. */
      requestId: string;
    }
  }
}

const ONLINE_USER_TO_SOCKET_ID_MAP = new Map<string, string>();

export interface LiveUserData {
  socketId: string;
  userId: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  currentPage: string;
  browser: string;
  device: string;
  loginTime: Date;
  lastActivity: Date;
}

export const LIVE_USERS_MAP = new Map<string, LiveUserData>();
const ADMIN_ROOM = "role:admin";

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST"],
  },
});

// Validate the ID format before passing it to MongoDB.
// This validation does not replace authentication.
function isDatabaseUserId(value: unknown): value is string {
  return typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value);
}

io.on("connection", (socket) => {
  console.log("a user connected with id:", socket.id);

  io.emit("onlineUsersCount", io.of("/").sockets.size);

  socket.on("start", async (payload) => {
    const { userId, userDetails } = payload ?? {};

    if (!isDatabaseUserId(userId)) {
      socket.emit("userSessionError", {
        message: "Invalid user session. Please sign in again.",
      });
      return;
    }

    try {
      const user = await User.findById(userId).select("name email role updatedAt");

      if (!socket.connected) return;

      if (!user) {
        socket.emit("userSessionError", {
          message: "User not found. Please sign in again.",
        });
        return;
      }

      // Remove any previous user mapping for this socket.
      for (const [mappedUserId, socketId] of Array.from(
        ONLINE_USER_TO_SOCKET_ID_MAP.entries()
      )) {
        if (socketId === socket.id && mappedUserId !== userId) {
          ONLINE_USER_TO_SOCKET_ID_MAP.delete(mappedUserId);
        }
      }

      ONLINE_USER_TO_SOCKET_ID_MAP.set(userId, socket.id);
      // Admin dashboard clients opt into the admin metrics room.
      if (user.role === "Admin" || user.role === "Super Admin") {
        socket.join(ADMIN_ROOM);
      }

      LIVE_USERS_MAP.set(socket.id, {
        socketId: socket.id,
        userId,
        name: user.name,
        email: user.email,
        avatar: avatarUrl(socket.handshake.headers.host, user),
        role: user.role,
        currentPage:
          typeof userDetails?.currentPage === "string"
            ? userDetails.currentPage
            : "/",
        browser:
          typeof userDetails?.browser === "string"
            ? userDetails.browser
            : "Unknown",
        device:
          typeof userDetails?.device === "string"
            ? userDetails.device
            : "Desktop",
        loginTime: new Date(),
        lastActivity: new Date(),
      });
    } catch {
      console.error("[socket:start] User lookup failed.");

      socket.emit("userSessionError", {
        message: "Could not load your user session.",
      });
    }
  });

  socket.on("page_change", (payload) => {
    const page = payload?.page;

    if (typeof page !== "string") return;

    const liveUser = LIVE_USERS_MAP.get(socket.id);

    if (liveUser) {
      liveUser.currentPage = page;
      liveUser.lastActivity = new Date();
      LIVE_USERS_MAP.set(socket.id, liveUser);
    }
  });

  socket.on("activity", () => {
    const liveUser = LIVE_USERS_MAP.get(socket.id);

    if (liveUser) {
      liveUser.lastActivity = new Date();
      LIVE_USERS_MAP.set(socket.id, liveUser);
    }
  });

  socket.on("notify", (payload) => {
    const userId = payload?.userId;

    if (!isDatabaseUserId(userId)) return;

    const room = ONLINE_USER_TO_SOCKET_ID_MAP.get(userId);

    if (room) {
      socket.to(room).emit("haveNotifications", true);
    }
  });

  socket.on("checkNotifications", async (payload) => {
    const userId = payload?.userId;

    if (!isDatabaseUserId(userId)) {
      socket.emit("userSessionError", {
        message: "Invalid user session. Please sign in again.",
      });
      return;
    }

    try {
      const user = await User.findById(userId).select("notifications");

      if (!socket.connected) return;

      if (!user) {
        socket.emit("userSessionError", {
          message: "User not found. Please sign in again.",
        });
        return;
      }

      const count = (user.notifications ?? []).filter(
        (item) => !item.read
      ).length;

      socket.emit("notificationsCount", { count });
    } catch {
      console.error("[socket:checkNotifications] User lookup failed.");

      socket.emit("userSessionError", {
        message: "Could not load notifications.",
      });
    }
  });

  socket.on("readAll", async (payload) => {
    const userId = payload?.userId;

    if (!isDatabaseUserId(userId)) {
      socket.emit("userSessionError", {
        message: "Invalid user session. Please sign in again.",
      });
      return;
    }

    try {
      const result = await User.updateOne(
        { _id: userId },
        { $set: { "notifications.$[].read": true } }
      );

      if (!socket.connected) return;

      if (result.matchedCount === 0) {
        socket.emit("userSessionError", {
          message: "User not found. Please sign in again.",
        });
        return;
      }

      socket.emit("notificationsCount", { count: 0 });
    } catch {
      console.error("[socket:readAll] Notification update failed.");

      socket.emit("userSessionError", {
        message: "Could not update notifications.",
      });
    }
  });

  socket.on("disconnect", (reason) => {
    console.log(reason, socket.id);

    for (const [userId, socketId] of Array.from(
      ONLINE_USER_TO_SOCKET_ID_MAP.entries()
    )) {
      if (socketId === socket.id) {
        ONLINE_USER_TO_SOCKET_ID_MAP.delete(userId);
      }
    }

    LIVE_USERS_MAP.delete(socket.id);
    io.emit("onlineUsersCount", io.of("/").sockets.size);
  });
});

// Remove inactive live-user entries after five minutes.
const liveUsersCleanup = setInterval(() => {
  const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);

  for (const [socketId, user] of Array.from(LIVE_USERS_MAP.entries())) {
    if (user.lastActivity < fiveMinsAgo) {
      LIVE_USERS_MAP.delete(socketId);
    }
  }
}, 60000);
liveUsersCleanup.unref();

// Existing metrics broadcast. Send only to authenticated admin sockets instead of
// every public visitor, and let the interval release process resources on shutdown.
setInterval(() => {
  const memoryUsage = process.memoryUsage();

  io.to(ADMIN_ROOM).emit("adminMetrics", {
    liveUsers: LIVE_USERS_MAP.size,
    memoryUsage: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
    cpuUsage: os.loadavg()[0].toFixed(2),
    socketConnections: io.of("/").sockets.size,
    serverUptime: process.uptime(),
    avgResponseTime: getAverageResponseTime().toFixed(2),
    cacheStats: cacheService.getStats(),
    dbState:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected",
  });
}, 10000).unref();

app.get("/health", (req, res) => {
  const memoryUsage = process.memoryUsage();
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "healthy" : "degraded",
    mongodb: databaseConnected ? "connected" : "disconnected",
    socket: "active",
    uptime: process.uptime(),
    memory: {
      rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
    },
    version: process.env.npm_package_version || "1.0.0",
  });
});

app.get("/test", (req, res) => {
  res.send("Hello from server side");
});

app.use("/post", postRouter);
app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use("/api/settings", settingsRouter);
app.use("/search", searchRouter);
app.use("/api/ai", aiRoutes);
app.use("/learn", publicCache(120), learnRouter);
app.use("/roadmap", publicCache(120), roadmapRouter);
app.use("/newsletter", publicCache(300), newsletterRouter);
app.use("/certificate", certificateRouter);
app.use("/progress/interview-prep", interviewPrepProgressRouter);
app.use("/interviews", publicCache(60), interviewRouter);
app.use("/api/feedback", feedbackRouter);
app.use("/api/copilot", copilotRouter);
app.use("/api/global-search", globalSearchRouter);

app.use(errorHandler);

export { server, io };
