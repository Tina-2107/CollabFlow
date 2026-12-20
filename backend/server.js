import express from "express";
import cors from "cors";
import dotenv from "dotenv";

//connect MongoDB to Express
import connectDB from "./src/config/db.js";
//routes
import healthRoutes from "./src/routes/healthRoutes.js";
import projectRoutes from "./src/routes/projectRoutes.js";
import testRoutes from "./src/routes/testRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

//routes

app.get("/", (req, res) => {
  res.json({
    message: "Collaborative Project Management API is running",
  });
});

app.use("/api/health", healthRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/test", testRoutes);

app.use("/api/auth", authRoutes);

connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
