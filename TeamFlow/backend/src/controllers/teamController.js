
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
