import { createContext, useCallback, useEffect, useMemo, useState } from "react";

import socket from "../services/socket";
import useAuth from "../hooks/useAuth";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/notificationService";

const NotificationContext = createContext(null);

const sortNotifications = (items) =>
  [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

const mergeNotifications = (items) => {
  const map = new Map();

  for (const item of items) {
    if (!item?._id) continue;
    map.set(item._id, item);
  }

  return sortNotifications(Array.from(map.values()));
};

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?._id ?? user?.id ?? null;

  const [state, setState] = useState({ ownerId: null, items: [] });
  const [loading, setLoading] = useState(false);

  const notifications = useMemo(
    () => (userId && state.ownerId === userId ? state.items : []),
    [state, userId],
  );

  const refreshNotifications = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!userId || !token) return;

    try {
      setLoading(true);
      const data = await getNotifications();
      const fetched = Array.isArray(data.notifications) ? data.notifications : [];
      setState((previous) => ({
        ownerId: userId,
        items: mergeNotifications([
          ...fetched,
          ...(previous.ownerId === userId ? previous.items : []),
        ]),
      }));
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!userId || !token) return;

    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        const data = await getNotifications();
        if (cancelled) return;
        const fetched = Array.isArray(data.notifications) ? data.notifications : [];
        setState({ ownerId: userId, items: mergeNotifications(fetched) });
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to load notifications:", error);
          setState({ ownerId: userId, items: [] });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    socket.auth = { token };

    const handleNotification = (notification) => {
      if (!notification?._id) return;
      setState((previous) => ({
        ownerId: userId,
        items: mergeNotifications([
          notification,
          ...(previous.ownerId === userId ? previous.items : []),
        ]),
      }));
    };

    socket.off("notification", handleNotification);
    socket.on("notification", handleNotification);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      cancelled = true;
      socket.off("notification", handleNotification);
      socket.disconnect();
    };
  }, [userId]);

  const markAsRead = useCallback(async (notificationId) => {
    if (!userId) return;

    setState((previous) => {
      if (previous.ownerId !== userId) return previous;
      return {
        ownerId: userId,
        items: previous.items.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      };
    });

    try {
      await markNotificationAsRead(notificationId);
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  }, [userId]);

  const markAllAsRead = useCallback(async () => {
    if (!userId) return;

    setState((previous) => {
      if (previous.ownerId !== userId) return previous;
      return {
        ownerId: userId,
        items: previous.items.map((notification) => ({ ...notification, isRead: true })),
      };
    });

    try {
      await markAllNotificationsAsRead();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
      refreshNotifications();
    }
  }, [refreshNotifications, userId]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.isRead).length,
    [notifications],
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading: userId ? loading : false,
        markAsRead,
        markAllAsRead,
        refreshNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;
