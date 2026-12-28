import express from "express";
import { getUserProfile,updateUserProfile,changePassword } from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get logged-in user's profile
router.get("/profile", authMiddleware, getUserProfile);
// Update logged-in user's profile
router.put("/profile", authMiddleware, updateUserProfile);
// Change logged-in user's password
router.put("/change-password", authMiddleware, changePassword);
export default router;