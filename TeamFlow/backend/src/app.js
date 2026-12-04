
import express from "express";
import cors from "cors";

const app = express();

// Allow requests from the Angular development server
app.use(cors({
  origin: "http://localhost:4200"
}));

// Parse incoming JSON requests
app.use(express.json());


app.get("/", (req, res) => {
  res.json({
    message: "Welcome to TeamFlow API"
  });
});

export default app;
