import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="p-4 p-md-5 mb-4 bg-light rounded-3 border">
      <div className="container-fluid py-2">
        <h1 className="display-5 fw-bold">Reastaurant</h1>
        <p className="col-md-8 fs-5 text-muted">
          Browse starters, main courses, and desserts, place orders, and track
          kitchen preparation status in real time.
        </p>

        {!isAuthenticated ? (
          <div className="d-flex gap-2 mt-3">
            <Link className="btn btn-primary" to="/login">
              Login
            </Link>
            <Link className="btn btn-outline-secondary" to="/signup">
              Create Account
            </Link>
          </div>
        ) : user?.role === "consumidor" ? (
          <div className="mt-3">
            <p className="mb-2">
              Welcome back, <strong>{user.name}</strong>!
            </p>
            <Link className="btn btn-success" to="/menu">
              Go to Menu &amp; Place Order
            </Link>
          </div>
        ) : (

          <div className="mt-3">
            <p className="mb-2">
              Welcome back, <strong>{user.name}</strong>!
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link className="btn btn-primary" to="/manage-menu">
                Manage Menu
              </Link>
              <Link className="btn btn-dark" to="/kitchen">
                Open Kitchen Orders
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}