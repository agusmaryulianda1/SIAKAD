import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";

function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser, initialized } = useAuth();
  if (!initialized) return null;
  if (!currentUser || !allowedRoles.includes(currentUser.role)) return <Navigate to="/login" replace />;
  return children;
}

export default ProtectedRoute;
