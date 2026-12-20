import { useNotifications } from "../context/NotificationContext";

const NotificationBell = () => {
  const { notifications, unreadCount } = useNotifications();

  return (
    <div className="notification-container">
      <button className="notification-bell">
        🔔
        {unreadCount > 0 && (
          <span className="notification-count">{unreadCount}</span>
        )}
      </button>

      <div className="notification-list">
        <h3>Notifications</h3>

        {notifications.length === 0 && <p>No notifications yet</p>}

        {notifications.map((notification) => (
          <div key={notification._id} className="notification-item">
            <p>{notification.message}</p>

            <small>{new Date(notification.createdAt).toLocaleString()}</small>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationBell;
