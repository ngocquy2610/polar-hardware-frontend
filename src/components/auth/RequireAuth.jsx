import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/authContext";

export default function RequireAuth({ children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <main aria-live="polite" className="auth-loading">
        Checking your account…
      </main>
    );
  }

  if (!user) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  return children;
}