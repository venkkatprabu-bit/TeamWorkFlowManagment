import express from "express";
import { 
    getProjectActivityLogs,
    getTeamActivityLogs
 } from "../controllers/activityLogController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeTeamRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
    "/teams/:teamId/projects/:projectId/activity-logs",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getProjectActivityLogs
);

router.get(
    "/teams/:teamId/activity-logs",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getTeamActivityLogs
);

export default router;