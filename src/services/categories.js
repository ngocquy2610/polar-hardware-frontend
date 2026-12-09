import { apiRequest } from "./api";

const CATEGORIES_PATH = "/categiries";

export function getCategories(options = {}) {
  return apiRequest(CATEGORIES_PATH, options);
}

export function createCategory(category, categoryAttribute, options = {}) {
  return apiRequest(CATEGORIES_PATH, {
    ...options,
    method: "POST",
    body: {
      category,
      ...(categoryAttribute ? { category_attribute: categoryAttribute } : {}),
    },
  });
}

export function updateCategory(id, category, categoryAttribute, options = {}) {
  return apiRequest(`${CATEGORIES_PATH}/${encodeURIComponent(id)}`, {
    ...options,
    method: "PATCH",
    body: {
      category,
      ...(categoryAttribute ? { category_attribute: categoryAttribute } : {}),
    },
  });
}

export function deleteCategory(id, options = {}) {
  return apiRequest(`${CATEGORIES_PATH}/${encodeURIComponent(id)}`, {
    ...options,
    method: "DELETE",
  });
}
