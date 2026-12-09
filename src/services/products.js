import { apiRequest } from "./api";

export function getProducts({ page, per_page, ...options } = {}) {
  const query = new URLSearchParams();
  if (page !== undefined) query.set("page", page);
  if (per_page !== undefined) query.set("per_page", per_page);
  const queryString = query.toString();

  return apiRequest(
    `/products${queryString ? `?${queryString}` : ""}`,
    options,
  );
}

export function getProduct(id, options = {}) {
  return apiRequest(`/products/${encodeURIComponent(id)}`, options);
}

export function createProduct(product, options = {}) {
  return apiRequest("/products", {
    ...options,
    method: "POST",
    body: { product },
  });
}

export function updateProduct(id, product, options = {}) {
  return apiRequest(`/products/${encodeURIComponent(id)}`, {
    ...options,
    method: "PATCH",
    body: { product },
  });
}

export function deleteProduct(id, options = {}) {
  return apiRequest(`/products/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}
