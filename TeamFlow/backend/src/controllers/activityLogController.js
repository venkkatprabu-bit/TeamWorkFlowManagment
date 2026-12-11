import pool from "../config/db.js";

export const getProjectActivityLogs = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);

        const result = await pool.query(
            `SELECT
                al.id,
                al.task_id,
                al.project_id,
                al.user_id,
                u.name AS user_name,
                al.action,
                al.created_at
             FROM activity_logs al
             LEFT JOIN users u ON al.user_id = u.id
             WHERE al.project_id = $1
             AND EXISTS (
                 SELECT 1
                 FROM projects p
                 WHERE p.id = al.project_id
                 AND p.team_id = $2
             )
             ORDER BY al.created_at DESC`,
            [projectId, teamId]
        );

        return res.status(200).json({
            message: "Project activity logs fetched successfully",
            count: result.rows.length,
            activities: result.rows
        });

    } catch (error) {
        console.error("Get project activity logs error:", error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const getTeamActivityLogs = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);

        const result = await pool.query(
            `SELECT
                al.id,
                al.task_id,
                al.project_id,
                p.name AS project_name,
                al.user_id,
                u.name AS user_name,
                al.action,
                al.created_at
             FROM activity_logs al
             JOIN projects p ON al.project_id = p.id
             LEFT JOIN users u ON al.user_id = u.id
             WHERE p.team_id = $1
             ORDER BY al.created_at DESC`,
            [teamId]
        );

        return res.status(200).json({
            message: "Team activity logs fetched successfully",
            count: result.rows.length,
            activities: result.rows
        });

    } catch (error) {
        console.error("Get team activity logs error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};