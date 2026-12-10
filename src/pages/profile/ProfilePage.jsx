import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../../components/header/Header";
import { useAuth } from "../../context/authContext";
import { getAddresses } from "../../services/addresses";

export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [addressError, setAddressError] = useState("");
  const [error, setError] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getAddresses({ signal: controller.signal })
      .then((response) => setAddresses(response?.addresses || []))
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setAddressError(requestError.message || "Could not load saved addresses.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingAddresses(false);
      });

    return () => controller.abort();
  }, []);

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

          {(location.state?.addressCreated || location.state?.addressUpdated) && (
            <p className="profile-feedback address-created-feedback" role="status">
              {location.state.addressUpdated ? "Address updated." : "Address saved to your account."}
            </p>
          )}

          <section aria-labelledby="profile-addresses-title" className="profile-panel profile-address-panel">
            <div className="profile-panel-heading">
              <div>
                <h2 id="profile-addresses-title">Shipping addresses</h2>
                <p>{addresses.length ? `${addresses.length} saved ${addresses.length === 1 ? "address" : "addresses"}` : "Add an address for your next order."}</p>
              </div>
              <Link className="profile-add-address" to="/addresses/new">
                Add address <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="saved-addresses">
              {isLoadingAddresses ? (
                <p aria-live="polite" className="saved-address-state">Loading saved addresses…</p>
              ) : addressError ? (
                <p className="profile-feedback is-error" role="alert">{addressError}</p>
              ) : addresses.length ? (
                addresses.map((address) => (
                  <Link
                    className={address.is_default ? "saved-address is-default" : "saved-address"}
                    key={address.id}
                    to={`/addresses/${address.id}/edit`}
                  >
                    <div className="saved-address-topline">
                      <strong>{address.full_name}</strong>
                      {address.is_default && <span className="default-address-badge">Default</span>}
                    </div>
                    <p>{address.street_line_1}</p>
                    <p>{[address.ward, address.city].filter(Boolean).join(", ")}</p>
                    <span className="saved-address-phone">{address.phone}</span>
                  </Link>
                ))
              ) : (
                <p className="saved-address-state">No saved addresses yet. Add one for checkout.</p>
              )}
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
