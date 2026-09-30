import express from "express";
import { 
  chatWithAI, 
  generateRoadmap, 
  getChatHistory, 
  getChatSession, 
  getRoadmaps,
  summarizeUrl
} from "../controllers/aiController";
// Assuming authMiddleware exists and is exported from middleware/auth or similar.
import isAuthenticated from "../middlewares/auth"; 
import aiInterviewRoutes from './aiInterviewRoutes';

const router = express.Router();

// Only Interview has a scoped local-development guest guard.
router.use('/interview', aiInterviewRoutes);
router.use(isAuthenticated); // AI features require authentication

// Chat endpoints
router.post("/chat", chatWithAI);
router.get("/chat/history", getChatHistory);
router.get("/chat/session/:id", getChatSession);

// Roadmap endpoints
router.post("/roadmap/generate", generateRoadmap);
router.get("/roadmap", getRoadmaps);

// Summarization endpoints
router.post("/summarize-url", summarizeUrl);

export default router;
