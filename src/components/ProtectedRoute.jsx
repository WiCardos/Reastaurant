import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Utilizar protecção de rotas: 1V
// Utilizar componentes e props: 3v
export default function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}