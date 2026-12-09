import { apiRequest } from "./api";

export function getAddresses(options = {}) {
  return apiRequest("/addresses", options);
}

export function getAddress(id, options = {}) {
  return apiRequest(`/addresses/${encodeURIComponent(id)}`, options);
}

export function createAddress(address, options = {}) {
  return apiRequest("/addresses", {
    ...options,
    method: "POST",
    body: { address },
  });
}

export function updateAddress(id, address, options = {}) {
  return apiRequest(`/addresses/${encodeURIComponent(id)}`, {
    ...options,
    method: "PATCH",
    body: { address },
  });
}

export function deleteAddress(id, options = {}) {
  return apiRequest(`/addresses/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}
