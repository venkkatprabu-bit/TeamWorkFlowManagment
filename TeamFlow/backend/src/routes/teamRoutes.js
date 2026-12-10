
import { Router } from "express";

import {
    createTeam,
    addTeamMember,
    getTeamMembers,
    getMyTeams,
    getTeamDetails,
    removeTeamMember
} from "../controllers/teamController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeTeamRoles from "../middleware/roleMiddleware.js";

const router = Router();

// Create a team
router.post("/", authMiddleware, createTeam);

// Add a member to a team (Admin only)
router.post(
    "/:teamId/members",
    authMiddleware,
    authorizeTeamRoles("admin"),
    addTeamMember
);

// Remove a member from a team (Admin only)
router.delete(
    "/:teamId/members/:userId",
    authMiddleware,
    authorizeTeamRoles("admin"),
    removeTeamMember
);

router.get(
    "/my-teams",
    authMiddleware,
    getMyTeams
);

router.get(
    "/:teamId/members",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getTeamMembers
);

router.get(
    "/:teamId",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getTeamDetails
);
export default router;
