import { createContext, useEffect, useState } from "react";

import socket from "../services/socket";
import useAuth from "../hooks/useAuth";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!user || !token) {
      return;
    }

    socket.auth = { token };
    socket.connect();

    const handleNotification = (notification) => {
      setNotifications((previous) => [notification, ...previous]);
    };

    socket.on("notification", handleNotification);

    return () => {
      socket.off("notification", handleNotification);
      socket.disconnect();
    };
  }, [user]);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;
