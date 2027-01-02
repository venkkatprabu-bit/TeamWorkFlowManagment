import pool from "../config/db.js";

export const createTask = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);

        const {
            title,
            description,
            assigned_to,
            status,
            priority,
            due_date
        } = req.body;

        if (!title || typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const validPriorities = ["low", "medium", "high"];
        const validStatuses = ["todo", "in_progress", "done"];

        if (status !== undefined && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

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

        
        const client = await pool.connect();

        try {
            // Start transaction
            await client.query("BEGIN");

            // Create task
            const result = await client.query(
                `INSERT INTO tasks
                    (project_id, title, description, assigned_to, status, priority, due_date)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING *`,
                [
                    projectId,
                    title.trim(),
                    description || null,
                    assigned_to ?? null,
                    status ?? "todo",
                    priority ?? "medium",
                    due_date ?? null
                ]
            );

            // Record task creation activity
            const task = result.rows[0];
            await client.query(
            `INSERT INTO activity_logs (task_id, project_id, user_id, action)
            VALUES ($1, $2, $3, $4)`,
            [
                task.id,
                projectId,
                req.user.id,
                `Created task: ${task.title}`
            ]
            );

            // Commit transaction
            await client.query("COMMIT");

            return res.status(201).json({
                message: "Task created successfully",
                task
            });

        } catch (error) {
            await client.query("ROLLBACK");
            throw error;

        } finally {
            client.release();
        }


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

        // Read filters from query parameters
        const { status, priority, assigned_to, due_date, search } = req.query;

        const conditions = ["t.project_id = $1"];
        const values = [projectId];

        // Filter by status
        if (status) {
            if (!["todo", "in_progress", "done"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid task status"
                });
            }

            values.push(status);
            conditions.push(`t.status = $${values.length}`);
        }

        // Filter by priority
        if (priority) {
            if (!["low", "medium", "high"].includes(priority)) {
                return res.status(400).json({
                    message: "Invalid task priority"
                });
            }

            values.push(priority);
            conditions.push(`t.priority = $${values.length}`);
        }

        // Filter by assigned user
        if (assigned_to) {
            const assignedUserId = Number(assigned_to);

            if (!Number.isInteger(assignedUserId) || assignedUserId <= 0) {
                return res.status(400).json({
                    message: "Invalid assigned user ID"
                });
            }

            values.push(assignedUserId);
            conditions.push(`t.assigned_to = $${values.length}`);
        }

        if (due_date) {
            if (typeof due_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(due_date)) {
                return res.status(400).json({ message: "Invalid due date filter" });
            }
            values.push(due_date);
            conditions.push(`t.due_date = $${values.length}`);
        }

        if (search) {
            if (typeof search !== "string") {
                return res.status(400).json({ message: "Invalid search value" });
            }
            values.push(`%${search.trim()}%`);
            conditions.push(`(t.title ILIKE $${values.length} OR t.description ILIKE $${values.length})`);
        }

        // Sorting: interpolate only allowlisted columns and directions.
        const sortBy = req.query.sortBy || "created_at";
        const order = req.query.order || "DESC";
        const allowedSortFields = ["created_at", "due_date", "priority", "status"];

        if (typeof sortBy !== "string" || !allowedSortFields.includes(sortBy)) {
            return res.status(400).json({
                message: "Invalid sorting field"
            });
        }

        if (typeof order !== "string" || !["ASC", "DESC"].includes(order.toUpperCase())) {
            return res.status(400).json({
                message: "Invalid sorting order"
            });
        }
        const sortOrder = order.toUpperCase();

        // Pagination
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters"
            });
        }

        const offset = (page - 1) * limit;

        const countResult = await pool.query(
            `SELECT COUNT(*) AS total
             FROM tasks t
             WHERE ${conditions.join(" AND ")}`,
            values
        );

        const totalTasks = Number(countResult.rows[0].total);
        const totalPages = Math.ceil(totalTasks / limit);

        const result = await pool.query(
            `SELECT
                t.*,
                u.name AS assigned_user_name,
                u.email AS assigned_user_email
            FROM tasks t
            LEFT JOIN users u ON t.assigned_to = u.id
            WHERE ${conditions.join(" AND ")}
            ORDER BY ${sortBy === "priority"
                ? `CASE t.priority WHEN 'low' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END ${sortOrder}`
                : sortBy === "status"
                    ? `CASE t.status WHEN 'todo' THEN 1 WHEN 'in_progress' THEN 2 ELSE 3 END ${sortOrder}`
                    : `t.${sortBy} ${sortOrder}`}
            LIMIT $${values.length + 1}
            OFFSET $${values.length + 2}`,
            [...values, limit, offset]
        );

        return res.status(200).json({
        message: "Tasks retrieved successfully",
        total_tasks: totalTasks,
        current_page: page,
        limit: limit,
        total_pages: totalPages,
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
        const client = await pool.connect();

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

            await client.query("BEGIN");

            // Fetch existing task and verify team/project ownership
            const taskResult = await client.query(
                `SELECT t.*
                FROM tasks t
                JOIN projects p ON t.project_id = p.id
                WHERE t.id = $1
                AND t.project_id = $2
                AND p.team_id = $3
                FOR UPDATE OF t`,
                [taskId, projectId, teamId]
            );

            if (taskResult.rows.length === 0) {
                await client.query("ROLLBACK");
                return res.status(404).json({
                    message: "Task not found in this project"
                });
            }

            const oldTask = taskResult.rows[0];

            // Validate title
            if (title !== undefined &&
                (typeof title !== "string" || !title.trim())) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    message: "Task title cannot be empty"
                });
            }

            // Validate status
            const validStatuses = ["todo", "in_progress", "done"];

            if (status !== undefined && !validStatuses.includes(status)) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    message: "Invalid task status"
                });
            }

            // Validate priority
            const validPriorities = ["low", "medium", "high"];

            if (priority !== undefined &&
                !validPriorities.includes(priority)) {
                await client.query("ROLLBACK");
                return res.status(400).json({
                    message: "Invalid task priority"
                });
            }

            // Validate assigned user
            if (assigned_to !== undefined && assigned_to !== null) {
                if (!Number.isInteger(assigned_to) || assigned_to <= 0) {
                    await client.query("ROLLBACK");
                    return res.status(400).json({
                        message: "Invalid assigned user ID"
                    });
                }

                const memberResult = await client.query(
                    `SELECT user_id
                    FROM team_members
                    WHERE team_id = $1 AND user_id = $2`,
                    [teamId, assigned_to]
                );

                if (memberResult.rows.length === 0) {
                    await client.query("ROLLBACK");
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
                    await client.query("ROLLBACK");
                    return res.status(400).json({
                        message: "Invalid due date. Use YYYY-MM-DD format"
                    });
                }
            }

            // Update task
            const result = await client.query(
                `UPDATE tasks
                SET
                    title = COALESCE($1, title),
                    description = CASE WHEN $2::boolean THEN $3 ELSE description END,
                    assigned_to = CASE WHEN $4::boolean THEN $5 ELSE assigned_to END,
                    status = COALESCE($6, status),
                    priority = COALESCE($7, priority),
                    due_date = CASE WHEN $8::boolean THEN $9 ELSE due_date END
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

            const updatedTask = result.rows[0];

            // Identify exactly which fields changed
            const changes = [];

            const fields = [
                ["title", "Title"],
                ["description", "Description"],
                ["assigned_to", "Assignee"],
                ["status", "Status"],
                ["priority", "Priority"],
                ["due_date", "Due date"]
            ];

            for (const [field, label] of fields) {
                if (
                    oldTask[field] !== updatedTask[field] &&
                    String(oldTask[field] ?? null) !== String(updatedTask[field] ?? null)
                ) {
                    changes.push(
                        `${label} changed from ${oldTask[field] ?? "None"} to ${updatedTask[field] ?? "None"}`
                    );
                }
            }

            // Insert activity only if something actually changed
            if (changes.length > 0) {
                await client.query(
                `INSERT INTO activity_logs (task_id, project_id, user_id, action)
                VALUES ($1, $2, $3, $4)`,
                [
                    taskId,
                    projectId,
                    req.user.id,
                    changes.join("; ")
                ]
            );
            }

            await client.query("COMMIT");

            return res.status(200).json({
                message: "Task updated successfully",
                task: updatedTask,
                changes
            });

        } catch (error) {
            await client.query("ROLLBACK");

            console.error("Update task error:", error);

            return res.status(500).json({
                message: "Internal server error"
            });

        } finally {
            client.release();
        }
    };



export const deleteTask = async (req, res) => {
    const client = await pool.connect();

    try {
        const teamId = Number(req.params.teamId);
        const projectId = Number(req.params.projectId);
        const taskId = Number(req.params.taskId);

        await client.query("BEGIN");

        // Verify task belongs to the specified project and team
        const taskResult = await client.query(
            `SELECT t.*
             FROM tasks t
             JOIN projects p ON t.project_id = p.id
             WHERE t.id = $1
             AND t.project_id = $2
             AND p.team_id = $3
             FOR UPDATE OF t`,
            [taskId, projectId, teamId]
        );

        if (taskResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                message: "Task not found in this project"
            });
        }

        const task = taskResult.rows[0];

        // Record deletion activity before deleting the task
        await client.query(
            `INSERT INTO activity_logs (task_id, project_id, user_id, action)
            VALUES ($1, $2, $3, $4)`,
            [
                taskId,
                projectId,
                req.user.id,
                `Deleted task: ${task.title}`
            ]
        );

        // Delete task
        await client.query(
            `DELETE FROM tasks
             WHERE id = $1 AND project_id = $2`,
            [taskId, projectId]
        );

        await client.query("COMMIT");

        return res.status(200).json({
            message: "Task deleted successfully",
            deleted_task: task
        });

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Delete task error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });

    } finally {
        client.release();
    }
};

