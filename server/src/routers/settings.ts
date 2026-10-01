import express from "express";
import { getPublicSettings, toggleLoginSettings } from "../controllers/settings.controller";
import isAuthenticated, { adminGuard } from "../middlewares/auth";

const router = express.Router();

router.get("/public", getPublicSettings);
router.post("/toggle-login", isAuthenticated, adminGuard, toggleLoginSettings);

export default router;
