import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Header from "../../components/header/Header";
import { createAddress, getAddress, updateAddress } from "../../services/addresses";

const INITIAL_ADDRESS = {
  full_name: "",
  phone: "",
  street_line_1: "",
  ward: "",
  city: "",
  is_default: false,
};

function editableAddressFields(address = {}) {
  return Object.fromEntries(
    Object.keys(INITIAL_ADDRESS).map((field) => [
      field,
      address[field] ?? INITIAL_ADDRESS[field],
    ]),
  );
}

export default function CreateAddressPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const [address, setAddress] = useState(INITIAL_ADDRESS);
  const [isLoadingAddress, setIsLoadingAddress] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!id) return undefined;

    const controller = new AbortController();
    getAddress(id, { signal: controller.signal })
      .then((response) => {
        setAddress(editableAddressFields(response?.address));
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Could not load this address.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingAddress(false);
      });

    return () => controller.abort();
  }, [id]);

  function updateField(event) {
    const { name, value, checked, type } = event.target;
    setAddress((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      if (isEditing) {
        await updateAddress(id, address);
      } else {
        await createAddress(address);
      }
      navigate("/profile", {
        replace: true,
        state: { [isEditing ? "addressUpdated" : "addressCreated"]: true },
      });
    } catch (requestError) {
      const details = requestError.details?.error || requestError.details?.errors;
      setError(
        Array.isArray(details)
          ? details.join(". ")
          : requestError.message || "We couldn’t save this address.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="storefront address-page">
      <div className="announcement-bar">
        <p>Built for your next big idea</p>
        <span>Thoughtful hardware. Straight to your setup.</span>
      </div>
      <Header />

      <div className="address-shell">
        <Link className="profile-back-link" to="/profile">
          <span aria-hidden="true">←</span> Back to profile
        </Link>

        <div className="address-title-row">
          <div>
            <p className="eyebrow">Delivery details</p>
            <h1>{isEditing ? "Edit address" : "Add an address"}<span>.</span></h1>
            <p className="address-intro">Where should we send your next order?</p>
          </div>
          <span aria-hidden="true" className="address-index">01</span>
        </div>

        {isLoadingAddress ? (
          <div aria-live="polite" className="cart-state">Loading address…</div>
        ) : error && isEditing && !address.id ? (
          <div className="cart-state cart-error-state">
            <div>
              <p className="message-kicker">Address unavailable</p>
              <h2>We couldn’t load this address.</h2>
              <p>{error}</p>
            </div>
            <Link className="text-action" to="/profile">Back to profile <span aria-hidden="true">↗</span></Link>
          </div>
        ) : (
        <section aria-labelledby="address-form-title" className="address-form-panel">
          <div className="profile-panel-heading">
            <div>
              <h2 id="address-form-title">{isEditing ? "Edit address details" : "Address information"}</h2>
              <p>All fields are required unless marked optional.</p>
            </div>
          </div>

          <form className="address-form" onSubmit={handleSubmit}>
            <div className="address-form-grid">
              <label className="profile-field">
                <span>Recipient full name</span>
                <input
                  autoComplete="name"
                  name="full_name"
                  onChange={updateField}
                  required
                  value={address.full_name}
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
                  value={address.phone}
                />
              </label>
              <label className="profile-field address-field-wide">
                <span>Street address</span>
                <input
                  autoComplete="street-address"
                  name="street_line_1"
                  onChange={updateField}
                  placeholder="House number, street, building"
                  required
                  value={address.street_line_1}
                />
              </label>
              <label className="profile-field">
                <span>Ward</span>
                <input
                  autoComplete="address-level3"
                  name="ward"
                  onChange={updateField}
                  required
                  value={address.ward}
                />
              </label>
              <label className="profile-field">
                <span>City / province</span>
                <input
                  autoComplete="address-level1"
                  name="city"
                  onChange={updateField}
                  required
                  value={address.city}
                />
              </label>
            </div>

            <label className="address-default-option">
              <input
                checked={address.is_default}
                name="is_default"
                onChange={updateField}
                type="checkbox"
              />
              <span className="address-checkbox" aria-hidden="true" />
              <span>Set as my default shipping address</span>
            </label>

            {error && <p className="profile-feedback is-error" role="alert">{error}</p>}

            <div className="address-form-actions">
              <Link className="address-cancel-link" to="/profile">Cancel</Link>
              <button className="place-order-button" disabled={isSaving} type="submit">
                {isSaving ? "Saving address…" : isEditing ? "Save changes" : "Save address"}
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </form>
        </section>
        )}
      </div>

      <footer className="site-footer">
        <span>POLAR HARDWARE</span>
        <span>Good gear. Better everyday.</span>
      </footer>
    </main>
  );
}