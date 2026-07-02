import express from "express";
import {
	dashboardController,
	loginController,
	registerController,
	refershController,
	logOutController,
	seedRolesController,
	publishController,
	metricsController,
} from "../controllers/index.js";
import {
	authCheckMiddleware,
	roleCheckMiddleWare,
	permissionCheckMiddleWare,
} from "../middleware/index.js";
import { authLimiter } from "../middleware/rateLimiter.js";
const router = express.Router();
router.post("/register", registerController);
router.post("/login", authLimiter, loginController);
router.get(
	"/dashboard",
	authCheckMiddleware,
	roleCheckMiddleWare(["admin", "instructor", "mentor"]),
	dashboardController
);
router.post("/refresh", refershController);
router.post("/logout", authCheckMiddleware, logOutController);
router.post("/seed-roles", seedRolesController);
router.get(
	"/publish-course",
	authCheckMiddleware,
	permissionCheckMiddleWare(["publish:course"]),
	publishController
);

router.get("/health", metricsController);

export default router;
