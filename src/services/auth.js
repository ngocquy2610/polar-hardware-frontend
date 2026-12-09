import { apiRequest, fetchCsrfToken } from "./api";

export async function registerUser(user, options = {}) {
  const result = await apiRequest("/auth/sign_up", {
    ...options,
    method: "POST",
    body: user,
  });
  await fetchCsrfToken({ forceRefresh: true });
  return result;
}

export async function signIn(credentials, options = {}) {
  const result = await apiRequest("/auth/sign_in", {
    ...options,
    method: "POST",
    body: credentials,
  });
  await fetchCsrfToken({ forceRefresh: true });
  return result;
}

export function getCurrentUser(options = {}) {
  return apiRequest("/me", options);
}

export async function signOut(options = {}) {
  await apiRequest("/auth/sign_out", {
    ...options,
    method: "DELETE",
  });
  await fetchCsrfToken({ forceRefresh: true });
}
