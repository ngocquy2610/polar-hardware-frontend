import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProducts } from "../../services/products";
import { useAuth } from "../../context/authContext";
import { useCart } from "../../context/cartContext";

import Header from "../../components/header/Header";
import HomeCover from "../../components/homepage/HomeCover";
import ProductCard from "../../components/productCard/ProductCard";

const EMPTY_PRODUCTS = [];

export default function HomePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setIsLoading(true);
      setError("");

      try {
        const result = await getProducts({ signal: controller.signal });
        setData(result);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [reloadKey]);

  const products = Array.isArray(data?.products)
    ? data.products
    : Array.isArray(data)
      ? data
      : EMPTY_PRODUCTS;
  const categories = Array.isArray(data?.categories) ? data.categories : [];
  const visibleProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      const categoryName =
        product.category?.name ||
        product.category_name ||
        product.category ||
        "";
      const matchesCategory =
        activeCategory === "all" ||
        categoryName.toLowerCase() === activeCategory;
      const searchableText = [
        product.name,
        product.description,
        product.sku,
        product.brand?.name,
        product.brand_name,
        categoryName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesCategory && (!query || searchableText.includes(query));
    });
  }, [activeCategory, products, searchTerm]);

  async function addToCart(product) {
    if (!user) {
      navigate("/login", {
        state: { from: { pathname: "/" }, pendingProductId: product.id },
      });
      return { requiresAuthentication: true };
    }

    await addItem(product.id, 1);
  }

  return (
    <main className="storefront">
      <div className="announcement-bar">
        <p>Built for your next big idea</p>
        <span>Thoughtful hardware. Straight to your setup.</span>
      </div>
      <Header searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      <div className="page-shell">
        <HomeCover />

        <section className="catalog-section" id="product-catalog">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow">The hardware edit</p>
              <h2>Find your next favorite.</h2>
            </div>
            <p className="catalog-summary">
              Carefully chosen gear for work, play, and everything in between.
            </p>
          </div>

          <div className="catalog-toolbar">
            <div className="category-tabs" aria-label="Product categories">
              <button
                className={
                  activeCategory === "all"
                    ? "category-tab is-active"
                    : "category-tab"
                }
                onClick={() => setActiveCategory("all")}
                type="button"
              >
                All products
              </button>
              {categories.map((category) => {
                const name = category.name || category;
                const key = String(name).toLowerCase();

                return (
                  <button
                    className={
                      activeCategory === key
                        ? "category-tab is-active"
                        : "category-tab"
                    }
                    key={category.id || key}
                    onClick={() => setActiveCategory(key)}
                    type="button"
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            <span className="product-count">
              {isLoading
                ? "Loading products"
                : `${visibleProducts.length} products`}
            </span>
          </div>

          {isLoading ? (
            <div className="product-grid" aria-label="Loading products">
              {Array.from({ length: 4 }, (_, index) => (
                <div className="product-skeleton" key={index}>
                  <div className="skeleton-image" />
                  <div className="skeleton-line skeleton-line-short" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line skeleton-line-price" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="catalog-message">
              <div>
                <p className="message-kicker">Catalogue unavailable</p>
                <h3>We couldn’t reach the product shelf.</h3>
                <p>{error}</p>
              </div>
              <button
                className="text-action"
                onClick={() => setReloadKey((key) => key + 1)}
                type="button"
              >
                Try again <span aria-hidden="true">↗</span>
              </button>
            </div>
          ) : visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id || product.slug || product.sku}
                  product={product}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-message empty-message">
              <div>
                <p className="message-kicker">Nothing matched</p>
                <h3>No products found.</h3>
                <p>Try a different search or browse all products.</p>
              </div>
              <button
                className="text-action"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("all");
                }}
                type="button"
              >
                Clear filters <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
        </section>
      </div>

      <footer className="site-footer">
        <span>POLAR HARDWARE</span>
        <span>Good gear. Better everyday.</span>
      </footer>
    </main>
  );
}
