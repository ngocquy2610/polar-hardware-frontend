import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/header/Header";
import { useCart } from "../../context/cartContext";
import { getAddresses } from "../../services/addresses";
import { createOrder } from "../../services/orders";

function formatPrice(price) {
  const value = Number(price);
  return Number.isFinite(value)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(value)
    : "—";
}

export default function CheckoutPage() {
  const { cartItems, itemCount, isLoading, error, refreshCart } = useCart();
  const [addressId, setAddressId] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);
  const [addressError, setAddressError] = useState("");
  const [order, setOrder] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.product?.price || 0) * Number(item.quantity || 0),
    0,
  );

  useEffect(() => {
    const controller = new AbortController();

    getAddresses({ signal: controller.signal })
      .then((response) => {
        const savedAddresses = response?.addresses || [];
        setAddresses(savedAddresses);
        const defaultAddress = savedAddresses.find((address) => address.is_default);
        if (defaultAddress) setAddressId(String(defaultAddress.id));
        else if (savedAddresses.length > 0) setAddressId(String(savedAddresses[0].id));
      })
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

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const response = await createOrder(Number(addressId));
      setOrder(response?.order || response);
      try {
        await refreshCart();
      } catch {
        // The successful order response remains authoritative if cart refresh fails.
      }
    } catch (requestError) {
      const details = requestError.details?.errors;
      setSubmitError(
        Array.isArray(details)
          ? details.join(". ")
          : requestError.message || "We couldn’t place your order.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="storefront checkout-page">
      <div className="announcement-bar">
        <p>Built for your next big idea</p>
        <span>Thoughtful hardware. Straight to your setup.</span>
      </div>
      <Header />

      <div className="checkout-shell">
        {order ? (
          <section aria-labelledby="order-confirmation-title" className="order-confirmation">
            <span aria-hidden="true" className="order-confirmation-mark">✓</span>
            <p className="eyebrow">Order placed</p>
            <h1 id="order-confirmation-title">Thanks for your order.</h1>
            <p className="order-confirmation-copy">
              Your order has been created and inventory has been reserved.
            </p>
            <div className="order-reference">
              <span>Order reference</span>
              <strong>#{order.id}</strong>
            </div>
            {Array.isArray(order.order_items) && order.order_items.length > 0 && (
              <div className="confirmation-items">
                {order.order_items.map((item) => (
                  <div className="confirmation-item" key={item.id}>
                    <span>{item.product_name || item.sku} × {item.quantity}</span>
                    <strong>{formatPrice(Number(item.unit_price) * Number(item.quantity))}</strong>
                  </div>
                ))}
              </div>
            )}
            <Link className="cart-continue-button" to="/">
              Back to shopping <span aria-hidden="true">↗</span>
            </Link>
          </section>
        ) : (
          <>
            <Link className="profile-back-link" to="/cart">
              <span aria-hidden="true">←</span> Back to cart
            </Link>
            <div className="checkout-title-row">
              <div>
                <p className="eyebrow">Almost yours</p>
                <h1>Checkout<span>.</span></h1>
              </div>
              <span className="checkout-step">01 <i /> 01</span>
            </div>

            {isLoading ? (
              <div aria-live="polite" className="cart-state">Loading your order…</div>
            ) : error ? (
              <div className="cart-state cart-error-state">
                <div>
                  <p className="message-kicker">Cart unavailable</p>
                  <h2>We couldn’t load your order summary.</h2>
                  <p>{error}</p>
                </div>
                <Link className="text-action" to="/cart">Return to cart <span aria-hidden="true">↗</span></Link>
              </div>
            ) : cartItems.length === 0 ? (
              <div className="cart-empty-state">
                <p className="eyebrow">Your cart is empty</p>
                <h2>Add something before checkout.</h2>
                <Link className="cart-continue-button" to="/">Explore products <span aria-hidden="true">↗</span></Link>
              </div>
            ) : (
              <div className="checkout-layout">
                <section className="checkout-address-panel">
                  <div className="checkout-panel-heading">
                    <span className="checkout-panel-number">01</span>
                    <div>
                      <h2>Delivery address</h2>
                      <p>Choose an address saved to your account.</p>
                    </div>
                  </div>

                  {addressError ? (
                    <div className="address-api-notice is-error" role="alert">
                      <span aria-hidden="true">!</span>
                      <p>{addressError}</p>
                    </div>
                  ) : !isLoadingAddresses && addresses.length === 0 ? (
                    <div className="address-api-notice" role="note">
                      <span aria-hidden="true">!</span>
                      <p>
                        No saved addresses yet. <Link to="/addresses/new">Add one before checkout.</Link>
                      </p>
                    </div>
                  ) : null}

                  <form className="checkout-form" onSubmit={handleSubmit}>
                    <label className="profile-field" htmlFor="checkout-address-id">
                      <span>Saved address</span>
                      <select
                        id="checkout-address-id"
                        disabled={isLoadingAddresses || addresses.length === 0}
                        onChange={(event) => setAddressId(event.target.value)}
                        required
                        value={addressId}
                      >
                        {isLoadingAddresses ? (
                          <option value="">Loading addresses…</option>
                        ) : addresses.length === 0 ? (
                          <option value="">No saved addresses</option>
                        ) : (
                          addresses.map((address) => (
                            <option key={address.id} value={address.id}>
                              {address.full_name} — {address.street_line_1}, {[address.ward, address.city].filter(Boolean).join(", ")}{address.is_default ? " (Default)" : ""}
                            </option>
                          ))
                        )}
                      </select>
                      <small>Select the address that should receive this order.</small>
                    </label>

                    {submitError && (
                      <p className="profile-feedback is-error" role="alert">{submitError}</p>
                    )}

                    <button
                      className="place-order-button"
                      disabled={isSubmitting || isLoadingAddresses || !addressId || addresses.length === 0}
                      type="submit"
                    >
                      {isSubmitting ? "Placing order…" : "Place order"}
                      <span aria-hidden="true">↗</span>
                    </button>
                  </form>
                </section>

                <aside aria-label="Order summary" className="cart-summary checkout-summary">
                  <p className="eyebrow">Order summary</p>
                  <div className="checkout-review-items">
                    {cartItems.map((item) => (
                      <div className="checkout-review-item" key={item.id}>
                        <div>
                          <strong>{item.product?.name || `Product #${item.product_id}`}</strong>
                          <span>Qty {item.quantity}</span>
                        </div>
                        <b>{formatPrice(Number(item.product?.price || 0) * Number(item.quantity || 0))}</b>
                      </div>
                    ))}
                  </div>
                  <div className="summary-line">
                    <span>Items</span>
                    <strong>{itemCount}</strong>
                  </div>
                  <div className="summary-line">
                    <span>Subtotal</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>
                  <div className="summary-line summary-shipping">
                    <span>Shipping</span>
                    <span>Calculated by the order service</span>
                  </div>
                  <div className="summary-total">
                    <span>Order total</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>
                  <p className="checkout-note">The backend validates availability and stock when the order is submitted.</p>
                </aside>
              </div>
            )}
          </>
        )}
      </div>

      <footer className="site-footer">
        <span>POLAR HARDWARE</span>
        <span>Good gear. Better everyday.</span>
      </footer>
    </main>
  );
}