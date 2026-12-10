
import pool from "../config/db.js";

export const createProject = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const { name, description, deadline } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Project name is required"
            });
        }

        if (deadline && isNaN(Date.parse(deadline))) {
            return res.status(400).json({
                message: "Invalid deadline"
            });
        }

        const result = await pool.query(
            `INSERT INTO projects
                (team_id, name, description, deadline)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                teamId,
                name.trim(),
                description || null,
                deadline || null
            ]
        );

        return res.status(201).json({
            message: "Project created successfully",
            project: result.rows[0]
        });

    } catch (error) {
        console.error("Create project error:", error);

        if (error.code === "23503") {
            return res.status(404).json({
                message: "Team not found"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getTeamProjects = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);

        const result = await pool.query(
            `SELECT
                id,
                team_id,
                name,
                description,
                deadline,
                created_at
             FROM projects
             WHERE team_id = $1
             ORDER BY created_at DESC`,
            [teamId]
        );

        return res.status(200).json({
            message: "Team projects retrieved successfully",
            projects: result.rows
        });

    } catch (error) {
        console.error("Get team projects error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getProjectDetails = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const result = await pool.query(
            `SELECT
                id,
                team_id,
                name,
                description,
                deadline,
                created_at
             FROM projects
             WHERE id = $1 AND team_id = $2`,
            [projectId, teamId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found in this team"
            });
        }

        return res.status(200).json({
            message: "Project details retrieved successfully",
            project: result.rows[0]
        });

    } catch (error) {
        console.error("Get project details error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const updateProject = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);

        const { name, description, deadline } = req.body;

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        if (name !== undefined && (typeof name !== "string" || !name.trim())) {
            return res.status(400).json({
                message: "Project name cannot be empty"
            });
        }

        if (description !== undefined && description !== null && typeof description !== "string") {
            return res.status(400).json({
                message: "Description must be a string"
            });
        }

        if (deadline !== undefined && deadline !== null) {
            if (
                typeof deadline !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(deadline) ||
                !Number.isFinite(Date.parse(deadline)) ||
                new Date(deadline).toISOString().slice(0, 10) !== deadline
            ) {
                return res.status(400).json({
                    message: "Deadline must be a valid date in YYYY-MM-DD format"
                });
            }
        }

        const result = await pool.query(
            `UPDATE projects
             SET
                name = COALESCE($1, name),
                description = CASE
                    WHEN $2 THEN $3
                    ELSE description
                END,
                deadline = CASE
                    WHEN $4 THEN $5
                    ELSE deadline
                END
             WHERE id = $6 AND team_id = $7
             RETURNING *`,
            [
                name === undefined ? null : name.trim(),
                description !== undefined,
                description ?? null,
                deadline !== undefined,
                deadline ?? null,
                projectId,
                teamId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found in this team"
            });
        }

        return res.status(200).json({
            message: "Project updated successfully",
            project: result.rows[0]
        });

    } catch (error) {
        console.error("Update project error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const deleteProject = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);

        if (!Number.isInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM projects
             WHERE id = $1 AND team_id = $2
             RETURNING id, team_id, name`,
            [projectId, teamId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found in this team"
            });
        }

        return res.status(200).json({
            message: "Project deleted successfully",
            project: result.rows[0]
        });

    } catch (error) {
        console.error("Delete project error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

