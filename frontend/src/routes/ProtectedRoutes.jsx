import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/hook/useAuth";

export default function ProtectedRoutes() {
  const { isAuth, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
