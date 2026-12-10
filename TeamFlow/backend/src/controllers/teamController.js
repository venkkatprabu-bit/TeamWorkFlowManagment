
import pool from "../config/db.js";

export const createTeam = async (req, res) => {
    const client = await pool.connect();

    try {
        const { name } = req.body;
        const userId = req.user.id;

        // 1. Validate team name
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Team name is required"
            });
        }

        // 2. Start transaction
        await client.query("BEGIN");

        // 3. Create team
        const teamResult = await client.query(
            `INSERT INTO teams (name, created_by)
             VALUES ($1, $2)
             RETURNING id, name, created_by, created_at`,
            [name.trim(), userId]
        );

        const team = teamResult.rows[0];

        // 4. Add creator as team admin
        await client.query(
            `INSERT INTO team_members (team_id, user_id, role)
             VALUES ($1, $2, $3)`,
            [team.id, userId, "admin"]
        );

        // 5. Commit transaction
        await client.query("COMMIT");

        return res.status(201).json({
            message: "Team created successfully",
            team,
            membership: {
                user_id: userId,
                role: "admin"
            }
        });

    } catch (error) {

        // Rollback if any operation fails
        await client.query("ROLLBACK");

        console.error("Team creation error:", error);

        return res.status(500).json({
            message: "Failed to create team"
        });

    } finally {
        client.release();
    }
};

export const addTeamMember = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const { userId, role = "member" } = req.body;

        // 1. Validate team ID
        if (!Number.isInteger(teamId) || teamId <= 0) {
            return res.status(400).json({
                message: "Invalid team ID"
            });
        }

        // 2. Validate user ID
        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Valid user ID is required"
            });
        }

        // 3. Validate role
        if (!["member", "lead"].includes(role)) {
            return res.status(400).json({
                message: "Role must be either member or lead"
            });
        }

        // 4. Add user to team
        const result = await pool.query(
            `INSERT INTO team_members (team_id, user_id, role)
             VALUES ($1, $2, $3)
             RETURNING team_id, user_id, role, joined_at`,
            [teamId, userId, role]
        );

        return res.status(201).json({
            message: "Member added successfully",
            membership: result.rows[0]
        });

    } catch (error) {
        console.error("Add member error:", error);

        // User is already a member of this team
        if (error.code === "23505") {
            return res.status(409).json({
                message: "User is already a member of this team"
            });
        }

        // Team or user does not exist
        if (error.code === "23503") {
            return res.status(404).json({
                message: "Team or user not found"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getTeamMembers = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);

        const result = await pool.query(
            `SELECT
                u.id,
                u.name,
                u.email,
                tm.role,
                tm.joined_at
             FROM team_members tm
             JOIN users u ON tm.user_id = u.id
             WHERE tm.team_id = $1
             ORDER BY tm.joined_at ASC`,
            [teamId]
        );

        return res.status(200).json({
            message: "Team members retrieved successfully",
            members: result.rows
        });

    } catch (error) {
        console.error("Get team members error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getMyTeams = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                t.id,
                t.name,
                t.created_by,
                t.created_at,
                tm.role,
                tm.joined_at
             FROM team_members tm
             JOIN teams t ON tm.team_id = t.id
             WHERE tm.user_id = $1
             ORDER BY tm.joined_at ASC`,
            [userId]
        );

        return res.status(200).json({
            message: "Your teams retrieved successfully",
            teams: result.rows
        });

    } catch (error) {
        console.error("Get my teams error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getTeamDetails = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT
                t.id,
                t.name,
                t.created_by,
                t.created_at,
                tm.role AS your_role,
                COUNT(all_members.user_id)::INTEGER AS total_members
             FROM teams t
             JOIN team_members tm
                ON t.id = tm.team_id
             LEFT JOIN team_members all_members
                ON t.id = all_members.team_id
             WHERE t.id = $1
               AND tm.user_id = $2
             GROUP BY
                t.id,
                t.name,
                t.created_by,
                t.created_at,
                tm.role`,
            [teamId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Team not found or you are not a member"
            });
        }

        return res.status(200).json({
            message: "Team details retrieved successfully",
            team: result.rows[0]
        });

    } catch (error) {
        console.error("Get team details error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const removeTeamMember = async (req, res) => {
    try {
        const teamId = Number(req.params.teamId);
        const userId = Number(req.params.userId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM team_members
             WHERE team_id = $1
               AND user_id = $2
               AND role IN ('member', 'lead')
             RETURNING team_id, user_id, role`,
            [teamId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Member not found or cannot be removed"
            });
        }

        return res.status(200).json({
            message: "Team member removed successfully",
            membership: result.rows[0]
        });

    } catch (error) {
        console.error("Remove team member error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
    