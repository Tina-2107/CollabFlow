import express from "express";

import {
  getProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} from "../controllers/projectController.js";

import {
  createTask,
  getTasks,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from "../controllers/taskController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import getProject from "../middleware/projectMiddleware.js";

const router = express.Router();
router.use(authMiddleware);

//project route

router.get("/", getProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);
// MEMBER ROUTES
router.post("/:projectId/members", addMember);
router.delete("/:id/members/:userId", removeMember);
// TASK ROUTES
router.post("/:id/tasks", getProject, createTask);

router.get("/:id/tasks", getProject, getTasks);

router.put("/:id/tasks/:taskId", getProject, updateTask);

router.patch("/:id/tasks/:taskId/status", getProject, updateTaskStatus);

router.delete("/:id/tasks/:taskId", getProject, deleteTask);

export default router;
