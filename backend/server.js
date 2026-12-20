import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

// Load environment variables first
dotenv.config();

// Database
import connectDB from "./src/config/db.js";

// Routes
import healthRoutes from "./src/routes/healthRoutes.js";
import projectRoutes from "./src/routes/projectRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import notificationRoutes from "./src/routes/notificationRoutes.js";
import commentRoutes from "./src/routes/commentRoutes.js";
import dashboardRoutes from "./src/routes/dashboardRoutes.js";

// Socket
import configureSocket from "./src/socket/socket.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

// HTTP server
const server = http.createServer(app);

// Socket.IO server
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Configure socket authentication and events
configureSocket(io);

// Make io accessible inside controllers
app.set("io", io);

// Routes
app.get("/", (req, res) => {
  res.json({
    message: "Collaborative Project Management API is running",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", commentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Socket.IO server initialized`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
