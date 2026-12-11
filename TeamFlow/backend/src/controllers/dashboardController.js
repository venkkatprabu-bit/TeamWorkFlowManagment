import pool from "../config/db.js";

export const getTeamDashboard = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);

        const result = await pool.query(
            `SELECT
                (SELECT COUNT(*)
                 FROM projects
                 WHERE team_id = $1) AS total_projects,

                (SELECT COUNT(*)
                 FROM tasks t
                 JOIN projects p ON t.project_id = p.id
                 WHERE p.team_id = $1) AS total_tasks,

                (SELECT COUNT(*)
                 FROM tasks t
                 JOIN projects p ON t.project_id = p.id
                 WHERE p.team_id = $1
                 AND t.status = 'todo') AS todo_tasks,

                (SELECT COUNT(*)
                 FROM tasks t
                 JOIN projects p ON t.project_id = p.id
                 WHERE p.team_id = $1
                 AND t.status = 'in_progress') AS in_progress_tasks,

                (SELECT COUNT(*)
                 FROM tasks t
                 JOIN projects p ON t.project_id = p.id
                 WHERE p.team_id = $1
                 AND t.status = 'done') AS completed_tasks,

                (SELECT COUNT(*)
                 FROM team_members
                 WHERE team_id = $1) AS total_members
            `,
            [teamId]
        );

        return res.status(200).json({
            message: "Team dashboard statistics fetched successfully",
            dashboard: result.rows[0]
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};