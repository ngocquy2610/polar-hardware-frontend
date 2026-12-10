import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Header from "../../components/header/Header";
import { useCart } from "../../context/cartContext";

function formatPrice(price) {
  const value = Number(price);
  return Number.isFinite(value)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(value)
    : "—";
}

export default function CartPage() {
  const location = useLocation();
  const {
    cartItems,
    itemCount,
    isLoading,
    error,
    refreshCart,
    changeQuantity,
    removeItem,
  } = useCart();
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState(
    location.state?.cartError || "",
  );

  async function setQuantity(item, quantity) {
    if (quantity < 1 || quantity === Number(item.quantity)) return;
    setUpdatingId(item.id);
    setActionError("");

    try {
      await changeQuantity(item.id, quantity);
    } catch (requestError) {
      setActionError(requestError.message || "Could not update this quantity.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function removeCartItem(item) {
    setDeletingId(item.id);
    setActionError("");

    try {
      await removeItem(item.id);
    } catch (requestError) {
      setActionError(requestError.message || "Could not remove this item.");
    } finally {
      setDeletingId(null);
    }
  }

  async function retryLoadingCart() {
    try {
      await refreshCart();
    } catch (requestError) {
      setActionError(requestError.message || "Could not reload your cart.");
    }
  }

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.product?.price || 0) * Number(item.quantity || 0),
    0,
  );

  return (
    <main className="storefront cart-page">
      <div className="announcement-bar">
        <p>Built for your next big idea</p>
        <span>Thoughtful hardware. Straight to your setup.</span>
      </div>
      <Header />

      <div className="cart-shell">
        <Link className="profile-back-link" to="/">
          <span aria-hidden="true">←</span> Continue shopping
        </Link>
        <div className="cart-title-row">
          <div>
            <p className="eyebrow">Your selection</p>
            <h1>
              Your cart<span>.</span>
            </h1>
          </div>
          <span className="cart-item-total">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>

        {actionError && (
          <p
            className="profile-feedback is-error cart-action-feedback"
            role="alert"
          >
            {actionError}
          </p>
        )}

        {isLoading ? (
          <div aria-live="polite" className="cart-state">
            Loading your cart…
          </div>
        ) : error ? (
          <div className="cart-state cart-error-state">
            <div>
              <p className="message-kicker">Cart unavailable</p>
              <h2>We couldn’t load your cart.</h2>
              <p>{error}</p>
            </div>
            <button
              className="text-action"
              onClick={retryLoadingCart}
              type="button"
            >
              Try again <span aria-hidden="true">↗</span>
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="cart-empty-state">
            <span aria-hidden="true" className="empty-cart-mark">
              C
            </span>
            <p className="eyebrow">Nothing in here yet</p>
            <h2>Your next favorite is out there.</h2>
            <p>Browse the collection and add something made for your setup.</p>
            <Link className="cart-continue-button" to="/">
              Explore products <span aria-hidden="true">↗</span>
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section aria-label="Cart items" className="cart-items-list">
              {cartItems.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className="cart-item-image">
                    <img alt="" src="/cover.jpg" />
                  </div>
                  <div className="cart-item-info">
                    <p className="cart-item-kicker">Hardware</p>
                    <h2>
                      {item.product?.name || `Product #${item.product_id}`}
                    </h2>
                    <span className="cart-item-unit-price">
                      {formatPrice(item.product?.price)}
                    </span>
                  </div>
                  <div className="cart-item-controls">
                    <span className="quantity-label">Quantity</span>
                    <div
                      className="quantity-control"
                      aria-label={`Quantity for ${item.product?.name || "product"}`}
                    >
                      <button
                        aria-label="Decrease quantity"
                        disabled={
                          updatingId === item.id || Number(item.quantity) <= 1
                        }
                        onClick={() =>
                          setQuantity(item, Number(item.quantity) - 1)
                        }
                        type="button"
                      >
                        −
                      </button>
                      <output aria-live="polite">
                        {updatingId === item.id ? "…" : item.quantity}
                      </output>
                      <button
                        aria-label="Increase quantity"
                        disabled={updatingId === item.id}
                        onClick={() =>
                          setQuantity(item, Number(item.quantity) + 1)
                        }
                        type="button"
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="cart-remove-button"
                      disabled={deletingId === item.id || updatingId === item.id}
                      onClick={() => removeCartItem(item)}
                      type="button"
                    >
                      {deletingId === item.id ? "Removing…" : "Remove"}
                    </button>
                  </div>
                  <strong className="cart-item-total-price">
                    {formatPrice(
                      Number(item.product?.price || 0) *
                        Number(item.quantity || 0),
                    )}
                  </strong>
                </article>
              ))}
            </section>

            <aside aria-label="Order summary" className="cart-summary">
              <p className="eyebrow">Summary</p>
              <div className="summary-line">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div className="summary-line summary-shipping">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <Link className="checkout-button" to="/checkout">
                Checkout <span aria-hidden="true">↗</span>
              </Link>
              <p className="checkout-note">
                You’ll confirm a saved address on the next step.
              </p>
            </aside>
          </div>
        )}
      </div>

      <footer className="site-footer">
        <span>POLAR HARDWARE</span>
        <span>Good gear. Better everyday.</span>
      </footer>
    </main>
  );
}
