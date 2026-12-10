
import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeTeamRoles from "../middleware/roleMiddleware.js";
import { 
    createTask,
    getProjectTasks,
    getTaskById,
    updateTask,
    deleteTask 
 } from "../controllers/taskController.js";
const router = Router();

router.post(
    "/teams/:teamId/projects/:projectId/tasks",
    authMiddleware,
    authorizeTeamRoles("admin", "lead"),
    createTask
);

router.get(
    "/teams/:teamId/projects/:projectId/tasks",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getProjectTasks
);

router.get(
    "/teams/:teamId/projects/:projectId/tasks/:taskId",
    authMiddleware,
    authorizeTeamRoles("admin", "lead", "member"),
    getTaskById
);

router.put(
    "/teams/:teamId/projects/:projectId/tasks/:taskId",
    authMiddleware,
    authorizeTeamRoles("admin", "lead"),
    updateTask
);

router.delete(
    "/teams/:teamId/projects/:projectId/tasks/:taskId",
    authMiddleware,
    authorizeTeamRoles("admin", "lead"),
    deleteTask
);

export default router;
