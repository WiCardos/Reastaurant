import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function MainLayout() {
  // Utilização de Hooks: 2v
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <Link className="navbar-brand" to="/">
            Reastaurant
          </Link>

          <div className="navbar-nav me-auto">
            <NavLink className="nav-link" to="/">
              Home
            </NavLink>
            {/* Utilizar bloqueio por login de utilizador em certos elementos:1v */}
            {isAuthenticated && user?.role === "consumidor" && (
              <NavLink className="nav-link" to="/menu">
                Menu & Orders
              </NavLink>
            )}
            {/* Utilizar bloqueio por login de utilizador em certos elementos:1v */}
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
                {/* Utilizar bloqueio por login de utilizador em certos elementos:1v */}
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

      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>

      <footer className="bg-dark text-light py-3 mt-auto">
        <div className="container text-center small">
          &copy; 2026 Reastaurant - By Wilson Pontes Cardoso
        </div>
      </footer>
    </div>
  );
}