import User from "../models/User.js";
import Task from "../models/Task.js";
import createNotification from "../utils/createNotification.js";

// CREATE TASK
export const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, priority, dueDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    // Only members can create and assign tasks
    const membership = req.project.members.find(
      (member) => member.user.toString() === req.user._id.toString(),
    );

    if (!membership) {
      return res.status(403).json({
        message: "Only project members can create tasks",
      });
    }

    // Validate priority
    const validPriorities = ["LOW", "MEDIUM", "HIGH"];

    if (priority !== undefined && !validPriorities.includes(priority)) {
      return res.status(400).json({
        message: "Invalid task priority",
      });
    }

    // Validate assigned user
    if (assignedTo) {
      const isMember = req.project.members.some(
        (member) => member.user.toString() === assignedTo.toString(),
      );

      if (!isMember) {
        return res.status(400).json({
          message: "Assignee must be a project member",
        });
      }
    }

    // Validate due date
    let parsedDueDate = null;

    if (dueDate !== undefined && dueDate !== null && dueDate !== "") {
      parsedDueDate = new Date(dueDate);

      if (Number.isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          message: "Invalid due date",
        });
      }
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || "",
      project: req.project._id,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority: priority || "MEDIUM",
      dueDate: parsedDueDate,
    });

    if (task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
      try {
        const io = req.app.get("io");

        await createNotification({
          io,
          recipient: task.assignedTo.toString(),
          sender: req.user._id,
          project: req.project._id,
          task: task._id,
          message: `You were assigned a task: ${task.title}`,
          type: "TASK_ASSIGNED",
        });
      } catch (notificationError) {
        console.error("Notification creation failed:", notificationError);
      }
    }

    return res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("Create task error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// get task

export const getTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo } = req.query;

    const filter = {
      project: req.project._id,
    };

    if (status) {
      const validStatuses = ["TODO", "IN_PROGRESS", "DONE"];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid status filter",
        });
      }

      filter.status = status;
    }

    if (priority) {
      const validPriorities = ["LOW", "MEDIUM", "HIGH"];

      if (!validPriorities.includes(priority)) {
        return res.status(400).json({
          message: "Invalid priority filter",
        });
      }

      filter.priority = priority;
    }

    if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// updated task

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.taskId,
      project: req.project._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const membership = req.project.members.find(
      (member) => member.user.toString() === req.user._id.toString(),
    );

    const isAssignedDeveloper =
      membership && task.assignedTo?.toString() === req.user._id.toString();

    if (!isAssignedDeveloper) {
      return res.status(403).json({
        message: "You cannot update this task",
      });
    }

    const { title, description, priority, dueDate } = req.body;

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Invalid task title",
        });
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          message: "Invalid description",
        });
      }
      task.description = description.trim();
    }

    if (priority !== undefined) {
      if (!["LOW", "MEDIUM", "HIGH"].includes(priority)) {
        return res.status(400).json({
          message: "Invalid priority",
        });
      }
      task.priority = priority;
    }

    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === "") {
        task.dueDate = null;
      } else {
        const parsedDate = new Date(dueDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            message: "Invalid due date",
          });
        }

        task.dueDate = parsedDate;
      }
    }

    await task.save();

    return res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    console.error("Update task error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

// updated task status
export const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ["TODO", "IN_PROGRESS", "DONE"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid task status",
      });
    }

    const membership = req.project.members.find(
      (member) => member.user.toString() === req.user._id.toString(),
    );

    if (!membership) {
      return res.status(403).json({
        message: "Only project members can update task status",
      });
    }

    const task = await Task.findOne({
      _id: req.params.taskId,
      project: req.project._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    task.status = status;
    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    return res.status(200).json({
      message: "Task status updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update status error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

//delete task

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.taskId,
      project: req.project._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    // Only the task creator can delete it
    if (task.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the task creator can delete this task",
      });
    }

    await task.deleteOne();

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
