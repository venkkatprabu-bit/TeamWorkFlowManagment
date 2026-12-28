import pool from "../config/db.js";

export const getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                id,
                title,
                message,
                type,
                is_read,
                team_id,
                project_id,
                task_id,
                created_at
             FROM notifications
             WHERE user_id = $1
             ORDER BY created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            message: "Notifications retrieved successfully",
            total_notifications: result.rows.length,
            notifications: result.rows
        });

    } catch (error) {
        console.error("Get notifications error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const markNotificationAsRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const notificationId = Number(req.params.notificationId);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                message: "Invalid notification ID"
            });
        }

        const result = await pool.query(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE id = $1 AND user_id = $2
             RETURNING id, title, message, type, is_read, created_at`,
            [notificationId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            message: "Notification marked as read",
            notification: result.rows[0]
        });

    } catch (error) {
        console.error("Mark notification as read error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
export const markAllNotificationsAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE user_id = $1 AND is_read = FALSE
             RETURNING id`,
            [userId]
        );

        return res.status(200).json({
            message: "All notifications marked as read",
            updated_count: result.rowCount
        });

    } catch (error) {
        console.error("Mark all notifications as read error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
export const deleteNotification = async (req, res) => {
    try {
        const userId = req.user.id;
        const notificationId = Number(req.params.notificationId);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                message: "Invalid notification ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM notifications
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [notificationId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            message: "Notification deleted successfully",
            notification_id: result.rows[0].id
        });

    } catch (error) {
        console.error("Delete notification error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
    
};
export const getUnreadNotificationCount = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT COUNT(*) AS unread_count
             FROM notifications
             WHERE user_id = $1
             AND is_read = FALSE`,
            [userId]
        );

        return res.status(200).json({
            unread_count: Number(result.rows[0].unread_count)
        });

    } catch (error) {
        console.error("Get unread notification count error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};