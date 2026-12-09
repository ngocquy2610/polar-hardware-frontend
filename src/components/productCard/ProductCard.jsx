function formatPrice(price) {
  const value = Number(price);
  return Number.isFinite(value)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(value)
    : price;
}

export default function ProductCard({ product, onAddToCart }) {
  const image =
    product.image_url ||
    product.image ||
    (Array.isArray(product.images)
      ? product.images[0]?.url || product.images[0]
      : null);
  const brand = product.brand?.name || product.brand_name || "Polar select";
  const category =
    product.category?.name || product.category_name || "Hardware";
  const isOutOfStock = product.stock_status === "out_of_stock";
  const isComingSoon = product.stock_status === "coming_soon";

  return (
    <article className="product-card">
      <div className="product-media">
        <span className="product-category">{category}</span>
        <button
          aria-label={`Save ${product.name}`}
          className="save-product"
          type="button"
          title="Save product"
        >
          ♡
        </button>
        {image ? (
          <img alt={product.name} loading="lazy" src={image} />
        ) : (
          <div
            aria-label={`${product.name} product image`}
            className="product-image-fallback"
            role="img"
          >
            <img alt="" loading="lazy" src="/cover.jpg" />
            <span>{brand}</span>
          </div>
        )}
        {isComingSoon && (
          <span className="availability-badge">Coming soon</span>
        )}
      </div>
      <div className="product-details">
        <div className="product-brand-row">
          <span className="product-brand">{brand}</span>
          {product.sku && <span className="product-sku">{product.sku}</span>}
        </div>
        <h3>{product.name}</h3>
        {product.description && (
          <p className="product-description">{product.description}</p>
        )}
        <div className="product-purchase-row">
          <div className="product-prices">
            <strong>{formatPrice(product.price)}</strong>
            {product.compare_at_price && (
              <del>{formatPrice(product.compare_at_price)}</del>
            )}
          </div>
          <button
            aria-label={`Add ${product.name} to cart`}
            className="add-to-cart"
            disabled={isOutOfStock || isComingSoon}
            onClick={() => onAddToCart?.(product)}
            title={
              isOutOfStock
                ? "Out of stock"
                : isComingSoon
                  ? "Coming soon"
                  : "Add to cart"
            }
            type="button"
          >
            {isOutOfStock
              ? "Sold out"
              : isComingSoon
                ? "Notify me"
                : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
