import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        const result = await pool.query(`
        SELECT
            current_database() AS database,
            current_schema() AS schema,
            current_user AS username,
            inet_server_addr() AS server_address,
            inet_server_port() AS port,
            current_setting('search_path') AS search_path,
            to_regclass('public.users') AS users_table`
        );

        console.log("DATABASE DIAGNOSTICS:");
        console.log(result.rows[0]);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

startServer();