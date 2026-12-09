import { apiRequest } from "./api";

const PRODUCT_SPECIFICATIONS_PATH = "/product_specifications";

export function createProductSpecification(productSpecification, options = {}) {
  return apiRequest(PRODUCT_SPECIFICATIONS_PATH, {
    ...options,
    method: "POST",
    body: { product_specification: productSpecification },
  });
}

export function updateProductSpecification(
  id,
  productSpecification,
  options = {},
) {
  return apiRequest(
    `${PRODUCT_SPECIFICATIONS_PATH}/${encodeURIComponent(id)}`,
    {
      ...options,
      method: "PATCH",
      body: { product_specification: productSpecification },
    },
  );
}

export function deleteProductSpecification(id, options = {}) {
  return apiRequest(
    `${PRODUCT_SPECIFICATIONS_PATH}/${encodeURIComponent(id)}`,
    {
      ...options,
      method: "DELETE",
    },
  );
}
