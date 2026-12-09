import pool from "../config/db.js";

const authorizeTeamRoles = (...allowedRoles) => {

    return async (req, res, next) => {
        try {
            // 1. Get authenticated user's ID
            const userId = req.user.id;

            // 2. Get team ID from URL parameters
            const teamId = Number(req.params.teamId);

            if (!Number.isInteger(teamId) || teamId <= 0) {
                return res.status(400).json({
                    message: "Invalid team ID"
                });
            }

            // 3. Check user's role in this particular team
            const result = await pool.query(
                `SELECT role
                 FROM team_members
                 WHERE user_id = $1 AND team_id = $2`,
                [userId, teamId]
            );

            // 4. Check team membership
            if (result.rows.length === 0) {
                return res.status(403).json({
                    message: "You are not a member of this team"
                });
            }

            const userRole = result.rows[0].role;

            // 5. Check whether the role is permitted
            if (!allowedRoles.includes(userRole)) {
                return res.status(403).json({
                    message: "You do not have permission to perform this action"
                });
            }

            // 6. Store team information for later use
            req.team = {
                id: teamId,
                role: userRole
            };

            next();

        } catch (error) {
            console.error("Authorization error:", error);

            return res.status(500).json({
                message: "Internal server error"
            });
        }
    };
};

export default authorizeTeamRoles;
