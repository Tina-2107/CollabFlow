import Project from "../models/Project.js";
import mongoose from "mongoose";
import User from "../models/User.js";
//read all project
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      "members.user": req.user._id,
    })
      .populate("owner", "name email role")
      .populate("members.user", "name email role");

    res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// create new project
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }
    const project = await Project.create({
      name: name.trim(),
      description: description || "",
      owner: req.user._id,
      members: [
        {
          user: req.user._id,
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// get project by id or get one project

export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id)
      .populate("owner", "name email")
      .populate("members.user", "name email");
    console.log("PROJECT LOOKUP:", {
      requestedId: id,
      projectFound: !!project,
      authenticatedUserId: req.user?._id?.toString(),
      projectOwner: project?.owner?._id?.toString(),
      projectMembers: project?.members?.map((member) =>
        member.user?._id?.toString(),
      ),
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }
    //  Check whether logged-in user is a member
    const userId = req.user._id.toString();

    const isMember = project.members.some(
      (member) =>
        member.user?._id?.toString() === userId ||
        member.user?.toString() === userId,
    );

    //  User isn't a member

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this project",
      });
    }

    //  User is a member
    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// update project

export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const isMember = project.members.some(
      (member) => member.user.toString() === req.user._id.toString(),
    );

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Project name cannot be empty",
        });
      }
      project.name = name.trim();
    }

    if (description !== undefined) {
      project.description = description.trim();
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// delete Project
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("DELETE ID:", id);

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id);

    console.log("PROJECT FOUND:", project);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await Project.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("DELETE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// add member

export const addMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email } = req.body;

    console.log("PROJECT ID:", projectId);

    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyMember = project.members.some(
      (member) => member.user.toString() === user._id.toString(),
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "User is already a member",
      });
    }

    project.members.push({
      user: user._id,
    });

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Member added successfully",
      project,
    });
  } catch (error) {
    console.error("Add member error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// or remove member
export const removeMember = async (req, res) => {
  try {
    const { userId } = req.params;

    const originalLength = req.project.members.length;

    req.project.members = req.project.members.filter(
      (member) => member.user.toString() !== userId,
    );

    if (req.project.members.length === originalLength) {
      return res.status(404).json({
        message: "Member not found",
      });
    }

    await req.project.save();

    return res.status(200).json({
      message: "Member removed successfully",
    });
  } catch (error) {
    console.error("Remove member error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
