import express from "express";
import { getTeamDashboard } from "../controllers/dashboardController.js";
import authMiddleware  from "../middleware/authMiddleware.js";
import authorizeTeamRoles  from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get(
    "/teams/:teamId/dashboard",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getTeamDashboard
);

export default router;