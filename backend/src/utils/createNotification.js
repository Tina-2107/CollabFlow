import Notification from "../models/Notification.js";

const createNotification = async ({
  io,
  recipient,
  sender,
  project,
  task = null,
  type,
  message,
}) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      project,
      task,
      type,
      message,
    });

    const populatedNotification = await Notification.findById(notification._id)
      .populate("sender", "name email")
      .populate("project", "name")
      .populate("task", "title");

    if (io && recipient) {
      io.to(`user:${recipient.toString()}`).emit(
        "notification",
        populatedNotification,
      );
    }

    return populatedNotification;
  } catch (error) {
    console.error("Create notification error:", error);
    throw error;
  }
};

export default createNotification;
