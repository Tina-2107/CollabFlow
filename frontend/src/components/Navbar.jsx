import useNotifications from "../hooks/useNotifications";

const Navbar = () => {
  const { notifications, unreadCount } = useNotifications();

  return (
    <div>
      <h3>Notifications ({unreadCount})</h3>

      {notifications.map((notification) => (
        <div key={notification._id}>{notification.message}</div>
      ))}
    </div>
  );
};

export default Navbar;
