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

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/", getProjects);
router.post(
  "/",
  authorizeRoles("ADMIN", "MANAGER", "DEVELOPER"),
  createProject,
);
router.get("/:id", getProjectById);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);
router.post(
  "/:projectId/members",
  authMiddleware,
  authorizeRoles("ADMIN", "MANAGER", "DEVELOPER"),
  addMember,
);
router.delete("/:id/members/:userId", removeMember);
export default router;
