import jwt from "jsonwebtoken";
import User from "../models/User.js";

const configureSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const userId = decoded.userId || decoded.id;
      const user = await User.findById(userId).select("-password");

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userRoom = `user:${socket.user._id}`;

    socket.join(userRoom);

    console.log(`${socket.user.name} connected to notifications`);

    socket.on("disconnect", () => {
      console.log(`${socket.user.name} disconnected`);
    });
  });
};

export default configureSocket;
