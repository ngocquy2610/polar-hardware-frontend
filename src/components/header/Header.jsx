import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import { useCart } from "../../context/cartContext";

export default function Header({ searchTerm = "", onSearchChange }) {
  const { user, isLoading, logout } = useAuth();
  const { itemCount } = useCart();
  const [authError, setAuthError] = useState("");

  function handleSearch(event) {
    event.preventDefault();
  }

  async function handleSignOut() {
    setAuthError("");
    try {
      await logout();
    } catch (error) {
      setAuthError(error.message || "Could not sign out.");
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link aria-label="Polar Hardware home" className="brand-lockup" to="/">
          <span aria-hidden="true" className="brand-mark">
            P
          </span>
          <span className="brand-name">
            POLAR<span>HARDWARE</span>
          </span>
        </Link>

        <form className="site-search" onSubmit={handleSearch} role="search">
          <label className="visually-hidden" htmlFor="site-search-input">
            Search products
          </label>
          <input
            autoComplete="off"
            id="site-search-input"
            onChange={(event) => onSearchChange?.(event.target.value)}
            placeholder="Search components, keyboards, more..."
            type="search"
            value={searchTerm}
          />
          <button
            aria-label="Search products"
            className="search-submit"
            type="submit"
          >
            Search
          </button>
        </form>

        <nav aria-label="Shop actions" className="header-actions">
          <Link
            aria-label={`Cart, ${itemCount} items`}
            className="header-action cart-action"
            to="/cart"
          >
            Cart <span className="cart-count">{itemCount}</span>
          </Link>
          {isLoading ? (
            <span
              aria-label="Checking account"
              className="header-auth-loading"
            />
          ) : user ? (
            <>
              <Link className="header-action account-action" to="/profile">
                Account
              </Link>
              <button
                className="header-action signout-action"
                onClick={handleSignOut}
                type="button"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link className="header-action account-action" to="/login">
                Sign in
              </Link>
              <Link className="header-action register-action" to="/register">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
      {authError && (
        <p className="header-auth-error" role="alert">
          {authError}
        </p>
      )}
    </header>
  );
}
