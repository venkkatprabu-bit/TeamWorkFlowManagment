import { Router } from "express";

import { createTeam } from "../controllers/teamController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", authMiddleware, createTeam);

export default router;
