import { Navigate } from "react-router-dom";
import { useAuth } from "../hook/useAuth";

export default function DefaultNavigate() {
  const { isAuth, loading } = useAuth();

  if (loading) {
    return <div>Loading....</div>;
  }

  return isAuth ? (
    <Navigate to="/dashboard" replace />
  ) : (
    <Navigate to="/login" replace />
  );
}
