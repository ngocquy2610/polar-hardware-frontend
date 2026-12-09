import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/header/Header";
import { useAuth } from "../../context/authContext";

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [error, setError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    setError("");

    try {
      await logout();
      navigate("/");
    } catch (requestError) {
      setError(requestError.message || "We couldn’t sign you out.");
      setIsSigningOut(false);
    }
  }

  return (
    <main className="storefront profile-page">
      <div className="announcement-bar">
        <p>Built for your next big idea</p>
        <span>Thoughtful hardware. Straight to your setup.</span>
      </div>
      <Header />

      <div className="profile-shell">
        <Link className="profile-back-link" to="/">
          <span aria-hidden="true">←</span> Back to the shop
        </Link>

        <div className="profile-title-row">
          <div>
            <p className="eyebrow">Your Polar account</p>
            <h1>Profile &amp; details</h1>
          </div>
          <div aria-hidden="true" className="profile-avatar">
            {(user?.full_name || user?.email || "P").charAt(0).toUpperCase()}
          </div>
        </div>

        <div className="profile-layout">
          <aside className="profile-sidebar">
            <p className="profile-sidebar-label">Account</p>
            <a
              aria-current="page"
              className="profile-nav-item is-current"
              href="#profile-details"
            >
              Personal details <span aria-hidden="true">→</span>
            </a>
            <div className="profile-sidebar-note">
              <span className="profile-status-dot" />
              <p>Manage the details associated with your account.</p>
            </div>
          </aside>

          <section
            aria-labelledby="profile-details-title"
            className="profile-panel"
            id="profile-details"
          >
            <div className="profile-panel-heading">
              <div>
                <h2 id="profile-details-title">Personal details</h2>
                <p>Keep your contact information up to date.</p>
              </div>
              <span className="profile-panel-index">01 / 01</span>
            </div>

            <div className="profile-details-list">
              <div className="profile-detail-row">
                <span>Full name</span>
                <strong>{user?.full_name || "Not provided"}</strong>
              </div>
              <div className="profile-detail-row">
                <span>Email address</span>
                <strong>{user?.email || "Not provided"}</strong>
              </div>
              <div className="profile-detail-row">
                <span>Phone number</span>
                <strong>{user?.phone || "Not provided"}</strong>
              </div>
              <div className="profile-detail-row">
                <span>Account type</span>
                <strong>{user?.role || "Customer"}</strong>
              </div>
              {error && (
                <p className="profile-feedback is-error" role="alert">
                  {error}
                </p>
              )}
              <div className="profile-form-actions">
                <button
                  className="profile-signout-button"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  type="button"
                >
                  {isSigningOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      <footer className="site-footer">
        <span>POLAR HARDWARE</span>
        <span>Good gear. Better everyday.</span>
      </footer>
    </main>
  );
}
