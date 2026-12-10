import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { useCart } from "../../context/cartContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, isLoading, login, register } = useAuth();
  const { addItem } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasCompletedAuth, setHasCompletedAuth] = useState(false);

  if (!isLoading && user && !isSubmitting && !hasCompletedAuth) {
    return <Navigate replace to="/profile" />;
  }

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (isRegister && form.password !== form.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isRegister) {
        await register(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
      setHasCompletedAuth(true);

      if (location.state?.pendingProductId) {
        try {
          await addItem(location.state.pendingProductId, 1);
          navigate("/cart", { replace: true });
        } catch (cartError) {
          navigate("/cart", {
            replace: true,
            state: {
              cartError: cartError.message || "Could not add that product.",
            },
          });
        }
      } else {
        navigate(location.state?.from?.pathname || "/profile", {
          replace: true,
        });
      }
    } catch (requestError) {
      const details = requestError.details?.details;
      setError(
        Array.isArray(details) ? details.join(". ") : requestError.message,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section aria-labelledby="auth-title" className="auth-panel">
        <Link aria-label="Polar Hardware home" className="auth-brand" to="/">
          <span aria-hidden="true" className="brand-mark">
            P
          </span>
          <span className="brand-name">
            POLAR<span>HARDWARE</span>
          </span>
        </Link>

        <p className="eyebrow">Your Polar account</p>
        <h1 id="auth-title">
          {isRegister ? "Create your account." : "Welcome back."}
        </h1>
        <p className="auth-intro">
          {isRegister
            ? "A few details and you're ready to find your next favorite."
            : "Sign in to pick up where you left off."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label className="profile-field">
                <span>Full name</span>
                <input
                  autoComplete="name"
                  name="full_name"
                  onChange={updateField}
                  required
                  value={form.full_name}
                />
              </label>
              <label className="profile-field">
                <span>Phone number</span>
                <input
                  autoComplete="tel"
                  inputMode="tel"
                  name="phone"
                  onChange={updateField}
                  required
                  value={form.phone}
                />
              </label>
            </>
          )}
          <label className="profile-field">
            <span>Email address</span>
            <input
              autoComplete="email"
              name="email"
              onChange={updateField}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label className="profile-field">
            <span>Password</span>
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={6}
              name="password"
              onChange={updateField}
              required
              type="password"
              value={form.password}
            />
          </label>
          {isRegister && (
            <label className="profile-field">
              <span>Confirm password</span>
              <input
                autoComplete="new-password"
                minLength={6}
                name="password_confirmation"
                onChange={updateField}
                required
                type="password"
                value={form.password_confirmation}
              />
            </label>
          )}

          {error && (
            <p className="profile-feedback is-error" role="alert">
              {error}
            </p>
          )}

          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? "Please wait…"
              : isRegister
                ? "Create account"
                : "Sign in"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Polar Hardware?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
      <aside className="auth-aside">
        <img alt="A colorful custom-built PC setup" src="/cover.jpg" />
        <div className="auth-aside-shade" />
        <div className="auth-aside-copy">
          <p>POLAR HARDWARE / MEMBER ACCESS</p>
          <h2>
            Good gear.
            <br />
            Better everyday.
          </h2>
        </div>
      </aside>
    </main>
  );
}
