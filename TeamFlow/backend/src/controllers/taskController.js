import pool from "../config/db.js";

export const createTask = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);

        const {
            title,
            description,
            assigned_to,
            priority,
            due_date
        } = req.body;

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const validPriorities = ["low", "medium", "high"];

        if (
            priority !== undefined &&
            !validPriorities.includes(priority)
        ) {
            return res.status(400).json({
                message: "Priority must be low, medium or high"
            });
        }

        if (
            assigned_to !== undefined &&
            assigned_to !== null &&
            (!Number.isInteger(assigned_to) || assigned_to <= 0)
        ) {
            return res.status(400).json({
                message: "Invalid assigned user ID"
            });
        }

        if (due_date !== undefined && due_date !== null) {
            if (
                typeof due_date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(due_date) ||
                !Number.isFinite(Date.parse(due_date)) ||
                new Date(due_date).toISOString().slice(0, 10) !== due_date
            ) {
                return res.status(400).json({
                    message: "Invalid due date. Use YYYY-MM-DD format"
                });
            }
        }

        const projectResult = await pool.query(
            `SELECT id
             FROM projects
             WHERE id = $1 AND team_id = $2`,
            [projectId, teamId]
        );

        if (projectResult.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found in this team"
            });
        }

        if (assigned_to !== undefined && assigned_to !== null) {
            const memberResult = await pool.query(
                `SELECT user_id
                 FROM team_members
                 WHERE team_id = $1 AND user_id = $2`,
                [teamId, assigned_to]
            );

            if (memberResult.rows.length === 0) {
                return res.status(400).json({
                    message: "Assigned user is not a member of this team"
                });
            }
        }

        const result = await pool.query(
            `INSERT INTO tasks
                (project_id, title, description, assigned_to, priority, due_date)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                projectId,
                title.trim(),
                description || null,
                assigned_to ?? null,
                priority ?? "medium",
                due_date ?? null
            ]
        );

        return res.status(201).json({
            message: "Task created successfully",
            task: result.rows[0]
        });

    } catch (error) {
        console.error("Create task error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};



export const getProjectTasks = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);

        // Check whether the project belongs to this team
        const projectResult = await pool.query(
            `SELECT id
             FROM projects
             WHERE id = $1 AND team_id = $2`,
            [projectId, teamId]
        );

        if (projectResult.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found in this team"
            });
        }

        // Retrieve all tasks belonging to the project
        const result = await pool.query(
            `SELECT
                t.*,
                u.name AS assigned_user_name,
                u.email AS assigned_user_email
             FROM tasks t
             LEFT JOIN users u ON t.assigned_to = u.id
             WHERE t.project_id = $1
             ORDER BY t.created_at DESC`,
            [projectId]
        );

        return res.status(200).json({
            message: "Tasks retrieved successfully",
            total_tasks: result.rows.length,
            tasks: result.rows
        });

    } catch (error) {
        console.error("Get project tasks error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getTaskById = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);
        const taskId = Number(req.params.taskId);

        // Verify that the project belongs to this team
        const projectResult = await pool.query(
            `SELECT id
             FROM projects
             WHERE id = $1 AND team_id = $2`,
            [projectId, teamId]
        );

        if (projectResult.rows.length === 0) {
            return res.status(404).json({
                message: "Project not found in this team"
            });
        }

        // Retrieve the specific task
        const result = await pool.query(
            `SELECT
                t.*,
                u.name AS assigned_user_name,
                u.email AS assigned_user_email
             FROM tasks t
             LEFT JOIN users u ON t.assigned_to = u.id
             WHERE t.id = $1 AND t.project_id = $2`,
            [taskId, projectId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found in this project"
            });
        }

        return res.status(200).json({
            message: "Task retrieved successfully",
            task: result.rows[0]
        });

    } catch (error) {
        console.error("Get task error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};



export const updateTask = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);
        const taskId = Number(req.params.taskId);

        const {
            title,
            description,
            assigned_to,
            status,
            priority,
            due_date
        } = req.body;

        // Check whether the task exists in this project and team
        const taskResult = await pool.query(
            `SELECT t.id
             FROM tasks t
             JOIN projects p ON t.project_id = p.id
             WHERE t.id = $1
             AND t.project_id = $2
             AND p.team_id = $3`,
            [taskId, projectId, teamId]
        );

        if (taskResult.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found in this project"
            });
        }

        // Validate title
        if (title !== undefined &&
            (typeof title !== "string" || !title.trim())) {
            return res.status(400).json({
                message: "Task title cannot be empty"
            });
        }

        // Validate status
        const validStatuses = ["todo", "in_progress", "done"];

        if (status !== undefined && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        // Validate priority
        const validPriorities = ["low", "medium", "high"];

        if (priority !== undefined &&
            !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid task priority"
            });
        }

        // Validate assigned user
        if (assigned_to !== undefined && assigned_to !== null) {
            if (!Number.isInteger(assigned_to) || assigned_to <= 0) {
                return res.status(400).json({
                    message: "Invalid assigned user ID"
                });
            }

            const memberResult = await pool.query(
                `SELECT user_id
                 FROM team_members
                 WHERE team_id = $1 AND user_id = $2`,
                [teamId, assigned_to]
            );

            if (memberResult.rows.length === 0) {
                return res.status(400).json({
                    message: "Assigned user is not a member of this team"
                });
            }
        }

        // Validate due date
        if (due_date !== undefined && due_date !== null) {
            if (
                typeof due_date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(due_date) ||
                !Number.isFinite(Date.parse(due_date)) ||
                new Date(due_date).toISOString().slice(0, 10) !== due_date
            ) {
                return res.status(400).json({
                    message: "Invalid due date. Use YYYY-MM-DD format"
                });
            }
        }

        // Update task while preserving fields not supplied
        const result = await pool.query(
            `UPDATE tasks
             SET
                title = COALESCE($1, title),
                description = CASE
                    WHEN $2::boolean THEN $3
                    ELSE description
                END,
                assigned_to = CASE
                    WHEN $4::boolean THEN $5
                    ELSE assigned_to
                END,
                status = COALESCE($6, status),
                priority = COALESCE($7, priority),
                due_date = CASE
                    WHEN $8::boolean THEN $9
                    ELSE due_date
                END
             WHERE id = $10 AND project_id = $11
             RETURNING *`,
            [
                title !== undefined ? title.trim() : null,
                description !== undefined,
                description ?? null,
                assigned_to !== undefined,
                assigned_to ?? null,
                status ?? null,
                priority ?? null,
                due_date !== undefined,
                due_date ?? null,
                taskId,
                projectId
            ]
        );

        return res.status(200).json({
            message: "Task updated successfully",
            task: result.rows[0]
        });

    } catch (error) {
        console.error("Update task error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const deleteTask = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);
        const taskId = Number(req.params.taskId);

        // Verify that the task belongs to this project and team
        const result = await pool.query(
            `DELETE FROM tasks t
             USING projects p
             WHERE t.project_id = p.id
             AND t.id = $1
             AND p.id = $2
             AND p.team_id = $3
             RETURNING t.*`,
            [taskId, projectId, teamId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Task not found in this project"
            });
        }

        return res.status(200).json({
            message: "Task deleted successfully",
            deleted_task: result.rows[0]
        });

    } catch (error) {
        console.error("Delete task error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
