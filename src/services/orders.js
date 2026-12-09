import { apiRequest } from "./api";

export function createOrder(addressId, options = {}) {
  return apiRequest("/orders", {
    ...options,
    method: "POST",
    body: { order: { address_id: addressId } },
  });
}
