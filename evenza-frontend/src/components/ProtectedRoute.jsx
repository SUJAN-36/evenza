import { Navigate } from "react-router-dom";
import { getStoredUser } from "../services/api";

function ProtectedRoute({ children, adminOnly = false }) {
  const user = getStoredUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/events" replace />;
  }

  return children;
}

export default ProtectedRoute;