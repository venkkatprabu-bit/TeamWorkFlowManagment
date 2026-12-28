import express from "express";
import { getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    getUnreadNotificationCount
 } from "../controllers/notificationController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get logged-in user's notifications
router.get("/", authMiddleware, getNotifications);
// Get unread notification count
router.get("/unread-count", authMiddleware, getUnreadNotificationCount);
// Mark a notification as read
router.put("/:notificationId/read", authMiddleware, markNotificationAsRead);
// Mark all notifications as read
router.put("/read-all", authMiddleware, markAllNotificationsAsRead);
// Delete a notification
router.delete("/:notificationId", authMiddleware, deleteNotification);


export default router;