import { apiRequest } from "./api";

export function getCart(options = {}) {
  return apiRequest("/cart", options);
}

export function addCartItem(productId, quantity = 1, options = {}) {
  return apiRequest("/cart_items", {
    ...options,
    method: "POST",
    body: { cart_item: { product_id: productId, quantity } },
  });
}

export function updateCartItem(id, quantity, options = {}) {
  return apiRequest(`/cart_items/${encodeURIComponent(id)}`, {
    ...options,
    method: "PATCH",
    body: { cart_item: { quantity } },
  });
}

export function deleteCartItem(id, options = {}) {
  return apiRequest(`/cart_items/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}
