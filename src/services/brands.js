import { apiRequest } from "./api";

export function getBrands(options = {}) {
  return apiRequest("/brands", options);
}

export function getBrand(id, options = {}) {
  return apiRequest(`/brands/${encodeURIComponent(id)}`, options);
}

export function createBrand(brand, options = {}) {
  return apiRequest("/brands", {
    ...options,
    method: "POST",
    body: { brand },
  });
}

export function updateBrand(id, brand, options = {}) {
  return apiRequest(`/brands/${encodeURIComponent(id)}`, {
    ...options,
    method: "PATCH",
    body: { brand },
  });
}

export function deleteBrand(id, options = {}) {
  return apiRequest(`/brands/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}
