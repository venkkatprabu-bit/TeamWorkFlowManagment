
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeTeamRoles from "../middleware/roleMiddleware.js";

import {
    createProject,
    getTeamProjects,
    getProjectDetails,
    updateProject,
    deleteProject
} from "../controllers/projectController.js";

const router = Router();

router.post(
    "/teams/:teamId/projects",
    authMiddleware,
    authorizeTeamRoles("admin", "lead"),
    createProject
);

router.get(
    "/teams/:teamId/projects",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getTeamProjects
);

router.get(
    "/teams/:teamId/projects/:projectId",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getProjectDetails
);

router.put(
    "/teams/:teamId/projects/:projectId",
    authMiddleware,
    authorizeTeamRoles("admin", "lead"),
    updateProject
);

router.delete(
    "/teams/:teamId/projects/:projectId",
    authMiddleware,
    authorizeTeamRoles("admin", "lead"),
    deleteProject
)
export default router;
