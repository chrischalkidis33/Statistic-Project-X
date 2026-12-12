import "./App.css";
import { Routes, Route } from "react-router-dom";
import AuthPage from "./features/auth/AuthPage";
import Dashboard from "./features/dashboard/Dashboard";
import DefaultNavigate from "../src/features/auth/components/DefaultNavigate";
import ProtectedRoutes from "./routes/ProtectedRoutes";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DefaultNavigate />} />
      <Route path="/login" element={<AuthPage />} />
      {/* Protected Route για το dashboard όταν δεν υπάρχει ενεργός χρήστης*/}
      <Route element={<ProtectedRoutes />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
    </Routes>
  );
}
