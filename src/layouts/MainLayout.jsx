import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function MainLayout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to="/">
            Reastaurant
          </Link>

          <div className="navbar-nav me-auto">
            <NavLink className="nav-link" to="/">
              Home
            </NavLink>

            {isAuthenticated && user?.role === "consumidor" && (
              <NavLink className="nav-link" to="/menu">
                Menu & Orders
              </NavLink>
            )}

            {isAuthenticated && user?.role === "gestor" && (
              <>
                <NavLink className="nav-link" to="/manage-menu">
                  Manage Menu
                </NavLink>
                <NavLink className="nav-link" to="/kitchen">
                  Kitchen Orders
                </NavLink>
              </>
            )}
          </div>

          <div className="d-flex align-items-center gap-2">
            {!isAuthenticated ? (
              <>
                <NavLink className="btn btn-outline-light btn-sm" to="/login">
                  Login
                </NavLink>
                <NavLink className="btn btn-warning btn-sm" to="/signup">
                  Signup
                </NavLink>
              </>
            ) : (
              <>
                <span className="text-light small">
                  {user.name} ({user.role})
                </span>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="container py-4">
        <Outlet />
      </main>
    </div>
  );
}