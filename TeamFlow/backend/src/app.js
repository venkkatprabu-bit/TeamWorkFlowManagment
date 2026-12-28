import express from "express";
import cors from "cors";
import teamRoutes from "./routes/teamRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import activityLogRoutes from "./routes/activityLogRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();

app.use(cors({
    origin: "http://localhost:4200"
}));

app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to TeamFlow API"
    });
});

import authMiddleware from "./middleware/authMiddleware.js";

app.get("/api/protected", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "You accessed a protected route!",
        user: req.user
    });
});

app.use("/api/teams", teamRoutes);
app.use("/api", projectRoutes);
app.use("/api", taskRoutes);
app.use("/api", activityLogRoutes);
app.use("/api", dashboardRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);

export default app;