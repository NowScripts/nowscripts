import asyncHandler from "express-async-handler";
import User from "../models/user";
import Post from "../models/post";
import Course from "../models/course";
import Lesson from "../models/lesson";
import Roadmap from "../models/roadmap";
import InterviewPrepProgress from "../models/interviewPrepProgress";
import { InterviewSession } from "../models/AIInterview";
import Certificate from "../models/certificate";
import ActivityLog from "../models/activity_log";
import Newsletter from "../models/newsletter";
import os from "os";
import { avatarUrl } from "../utils/avatarUrl";
import { LIVE_USERS_MAP } from "../app";
import { cacheService } from "../utils/cache";

// GET /api/admin/dashboard
export const getDashboardStats = asyncHandler(async (req, res, next) => {
  const stats = await cacheService.fetchWithCache("dashboard_stats", async () => {
    const totalUsers = await User.countDocuments();
    
    // Calculate today's dates
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const startOfMonth = new Date();
    startOfMonth.setMonth(startOfMonth.getMonth() - 1);

    const [
      newUsersToday,
      newUsersThisWeek,
      newUsersThisMonth,
      googleSignins,
      emailSignins,
      activeUsersTodayObj
    ] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: startOfToday, $lte: endOfToday } }),
      User.countDocuments({ createdAt: { $gte: startOfWeek } }),
      User.countDocuments({ createdAt: { $gte: startOfMonth } }),
      User.countDocuments({ authProviders: "google" }),
      User.countDocuments({ authProviders: "password" }),
      ActivityLog.aggregate([
        { $match: { createdAt: { $gte: startOfToday } } },
        { $group: { _id: "$userId" } },
        { $count: "activeUsers" }
      ])
    ]);

    const activeUsersToday = activeUsersTodayObj.length > 0 ? activeUsersTodayObj[0].activeUsers : 0;

    return {
      totalUsers,
      newUsersToday,
      newUsersThisWeek,
      newUsersThisMonth,
      activeUsersToday,
      googleSignins,
      emailSignins,
    };
  }, 60);

  res.json({
    ...stats,
    usersOnlineNow: LIVE_USERS_MAP.size,
  });
});

// GET /api/admin/live-users
export const getLiveUsers = asyncHandler(async (req, res, next) => {
  const users = Array.from(LIVE_USERS_MAP.values()).map(user => ({
    socketId: user.socketId,
    userId: user.userId,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    currentPage: user.currentPage,
    browser: user.browser,
    device: user.device,
    loginTime: user.loginTime,
    lastActivity: user.lastActivity,
  }));
  res.json({ users });
});

// GET /api/admin/user-growth
export const getUserGrowth = asyncHandler(async (req, res, next) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const dailyRegistrations = await User.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ dailyRegistrations });
});

// GET /api/admin/content-analytics
export const getContentAnalytics = asyncHandler(async (req, res, next) => {
  const totalCourses = await Course.countDocuments();
  const totalLessons = await Lesson.countDocuments();
  const totalRoadmaps = await Roadmap.countDocuments();
  
  // Total Mock Tests and Questions can be counted from interview collections
  const totalCommunityPosts = await Post.countDocuments();
  const totalCertificatesIssued = await Certificate.countDocuments();
  const totalNewsletterArticles = await Newsletter.countDocuments();

  res.json({
    learning: {
      totalCourses,
      totalLessons,
      totalRoadmaps,
    },
    community: {
      totalPosts: totalCommunityPosts,
    },
    certificates: {
      issued: totalCertificatesIssued,
    },
    newsletter: {
      totalArticles: totalNewsletterArticles,
    }
  });
});

// GET /api/admin/system-health
export const getSystemHealth = asyncHandler(async (req, res, next) => {
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const usedMemory = totalMemory - freeMemory;
  const memoryUsagePercent = (usedMemory / totalMemory) * 100;

  const cpus = os.cpus();
  const cpuModel = cpus[0].model;

  res.json({
    backendStatus: "Online",
    databaseStatus: "Connected", // Mongoose status handled inherently
    socketIoStatus: "Active",
    serverUptime: process.uptime(),
    memoryUsage: memoryUsagePercent.toFixed(2),
    cpuModel,
    platform: os.platform(),
  });
});

// GET /api/admin/activity
export const getActivity = asyncHandler(async (req, res, next) => {
  const limit = parseInt(req.query.limit as string) || 20;
  const activities = await ActivityLog.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("userId", "name email updatedAt").lean();
    
  res.json({ activities: activities.map(item => ({ ...item, timestamp: item.createdAt,
    userId: item.userId ? { ...item.userId, avatar: avatarUrl(req.get("host"), item.userId as any) } : null,
  })) });
});

// GET /api/admin/revenue
export const getRevenue = asyncHandler(async (req, res, next) => {
  // Placeholder for future revenue integration
  res.json({
    currentRevenue: 0,
    premiumMembers: 0,
    certificatesSold: 0,
    courseSales: 0,
    internshipRevenue: 0,
    estimatedMonthlyRevenue: 0,
  });
});

// GET /api/admin/recent-users
export const getRecentUsers = asyncHandler(async (req, res, next) => {
  const limit = parseInt(req.query.limit as string) || 10;
  const users = await User.find()
    .select("name username email role isActive createdAt updatedAt")
    .sort({ createdAt: -1 })
    .limit(limit).lean();

  res.json({ users: users.map(user => ({ ...user, avatar: avatarUrl(req.get("host"), user) })) });
});

// GET /api/admin/interviews
export const getInterviewResults = asyncHandler(async (req, res, next) => {
  const requestedLimit = Number(req.query.limit || 50);
  const requestedOffset = Number(req.query.offset || 0);
  const limit = Number.isSafeInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 50;
  const offset = Number.isSafeInteger(requestedOffset) ? Math.max(requestedOffset, 0) : 0;

  const [sessions, total] = await Promise.all([
    InterviewSession.find({ status: "completed" })
      .sort({ updatedAt: -1 })
      .skip(offset)
      .limit(limit)
      .lean(),
    InterviewSession.countDocuments({ status: "completed" }),
  ]);

  const userIds = [...new Set(sessions.map(session => session.userId))];
  const users = await User.find({ _id: { $in: userIds } })
    .select("name username email")
    .lean();
  const usersById = new Map(users.map(user => [String(user._id), user]));

  const results = sessions.map(session => {
    const feedback = session.feedback || [];
    const scores = feedback
      .map(item => item.text?.match(/\bScore:\s*(\d+)\s*\/\s*100\b/i)?.[1])
      .filter((score): score is string => Boolean(score))
      .map(Number);
    const score = scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : null;
    const user = usersById.get(session.userId);

    return {
      id: String(session._id),
      student: user ? {
        id: String(user._id),
        name: user.name,
        username: user.username,
        email: user.email,
      } : {
        id: session.userId,
        name: "Unknown student",
        username: undefined,
        email: undefined,
      },
      moduleId: session.moduleId,
      moduleTitle: session.moduleTitle,
      difficulty: session.difficulty,
      duration: session.duration,
      status: session.status,
      completion: session.completion,
      score,
      questionCount: session.questions.length,
      answeredCount: session.answers.filter(answer => !answer.skipped && answer.text?.trim()).length,
      startedAt: session.createdAt,
      completedAt: session.updatedAt,
      questions: session.questions.map(question => {
        const answer = session.answers.find(item => item.questionId === question.questionId);
        const review = feedback.find(item => item.questionId === question.questionId);
        return {
          questionId: question.questionId,
          question: question.question,
          answer: answer?.skipped ? "Not answered" : answer?.text || "Not answered",
          feedback: review?.text || "Feedback unavailable",
          feedbackStatus: review?.status || "unavailable",
        };
      }),
    };
  });

  res.json({ results, total, hasMore: offset + results.length < total });
});
