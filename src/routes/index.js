import express from "express";
import {
	dashboardController,
	loginController,
	registerController,
	refershController,
	logOutController,
	seedRolesController,
} from "../controllers/index.js";
import { authCheckMiddleware } from "../middleware/index.js";
import { authLimiter } from "../middleware/rateLimiter.js";
const router = express.Router();
router.post("/register", registerController);
router.post("/login", authLimiter, loginController);
router.get("/dashboard", authCheckMiddleware, dashboardController);
router.post("/refresh", refershController);
router.post("/logout", authCheckMiddleware, logOutController);
router.post("/seed-roles", seedRolesController);

export default router;
