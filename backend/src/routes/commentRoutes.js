import express from "express";

import protect from "../middleware/authMiddleware.js";

import { getProject } from "../middleware/ProjectMiddleware.js";

import {
  addComment,
  getComments,
  deleteComment,
} from "../controllers/commentController.js";

const router = express.Router();

router.use(protect);

router.post("/:projectId/tasks/:taskId/comments", getProject, addComment);

router.get("/:projectId/tasks/:taskId/comments", getProject, getComments);

router.delete(
  "/:projectId/tasks/:taskId/comments/:commentId",
  getProject,
  deleteComment,
);

export default router;
