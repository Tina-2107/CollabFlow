import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  const closeMenu = () => setMenuOpen(false);

  const goToDashboard = () => {
    closeMenu();
    navigate("/dashboard");
  };

  const goToProjects = () => {
    closeMenu();

    if (window.location.pathname === "/dashboard") {
      document
        .getElementById("projects-section")
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/dashboard#projects-section");
    }
  };

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/login");
  };

  return (
    <>
      <header className="app-navbar">
        <div className="navbar-left">
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <h2>CollabFlow</h2>
          <span className="navbar-divider" />
          <span className="navbar-page-title">Workspace</span>
        </div>

        <div className="navbar-right">
          <NotificationBell />

          <div className="navbar-user">
            <div className="navbar-avatar">{initials}</div>

            <div className="navbar-user-info">
              <strong>{user?.name || "User"}</strong>
              <small>Workspace member</small>
            </div>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-nav-overlay" onMouseDown={closeMenu}>
          <aside
            className="mobile-nav-drawer"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="mobile-nav-header">
              <div className="mobile-nav-brand">
                <span className="brand-icon">C</span>
                <strong>CollabFlow</strong>
              </div>

              <button
                type="button"
                className="mobile-nav-close"
                onClick={closeMenu}
                aria-label="Close navigation menu"
              >
                ×
              </button>
            </div>

            <nav className="mobile-nav-links">
              <button type="button" onClick={goToDashboard}>
                <span>▦</span>
                Dashboard
              </button>

              <button type="button" onClick={goToProjects}>
                <span>▤</span>
                My Projects
              </button>
            </nav>

            <div className="mobile-nav-user">
              <div className="navbar-avatar">{initials}</div>
              <div>
                <strong>{user?.name || "User"}</strong>
                <small>Workspace member</small>
              </div>
            </div>

            <button type="button" className="mobile-nav-logout" onClick={handleLogout}>
              <span>↪</span>
              Logout
            </button>
          </aside>
        </div>
      )}
    </>
  );
};

export default Navbar;
