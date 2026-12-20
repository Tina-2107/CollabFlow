import Project from "../models/Project.js";
import Task from "../models/Task.js";

const STATUS_KEYS = ["TODO", "IN_PROGRESS", "DONE"];
const PRIORITY_KEYS = ["LOW", "MEDIUM", "HIGH"];

export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const projects = await Project.find({
      $or: [{ owner: userId }, { "members.user": userId }],
    }).select("_id");

    const projectIds = projects.map((project) => project._id);

    const [totalTasks, statusStats, priorityStats] = await Promise.all([
      Task.countDocuments({ project: { $in: projectIds } }),

      Task.aggregate([
        {
          $match: { project: { $in: projectIds } },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Task.aggregate([
        {
          $match: { project: { $in: projectIds } },
        },
        {
          $group: {
            _id: "$priority",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const statusCounts = STATUS_KEYS.reduce((accumulator, key) => {
      accumulator[key] = 0;
      return accumulator;
    }, {});

    const priorityCounts = PRIORITY_KEYS.reduce((accumulator, key) => {
      accumulator[key] = 0;
      return accumulator;
    }, {});

    statusStats.forEach((item) => {
      if (STATUS_KEYS.includes(item._id)) {
        statusCounts[item._id] = item.count;
      }
    });

    priorityStats.forEach((item) => {
      if (PRIORITY_KEYS.includes(item._id)) {
        priorityCounts[item._id] = item.count;
      }
    });

    const completionRate = totalTasks
      ? Math.round((statusCounts.DONE / totalTasks) * 100)
      : 0;

    return res.status(200).json({
      success: true,
      totalProjects: projects.length,
      totalTasks,
      statusCounts,
      priorityCounts,
      completionRate,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics",
    });
  }
};
