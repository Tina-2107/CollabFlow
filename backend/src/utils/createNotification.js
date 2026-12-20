import Notification from "../models/Notification.js";

const createNotification = async ({
  recipient,
  sender,
  type,
  message,
  task,
}) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      message,
      task,
    });

    return notification;
  } catch (error) {
    console.error("Create notification error:", error);
    throw error;
  }
};

export default createNotification;
