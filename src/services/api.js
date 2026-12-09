// api.js
const configuredBaseUrl = (import.meta.env.VITE_API_BASE_URL || "/api").replace(
  /\/+$/,
  "",
);
export const API_ROOT_URL = configuredBaseUrl.endsWith("/api/v1")
  ? configuredBaseUrl.slice(0, -7)
  : configuredBaseUrl.endsWith("/api")
    ? configuredBaseUrl.slice(0, -4)
    : configuredBaseUrl;
const BASE_URL = `${API_ROOT_URL}/api/v1`;
let csrfToken;

export async function fetchCsrfToken({ forceRefresh = false, signal } = {}) {
  if (csrfToken && !forceRefresh) return csrfToken;

  const response = await fetch(`${BASE_URL}/csrf`, {
    headers: { Accept: "application/json" },
    credentials: "include",
    signal,
  });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new Error(
      payload?.error || `CSRF request failed: ${response.status}`,
    );
  }

  csrfToken = payload.csrf_token;
  return csrfToken;
}

export async function apiRequest(path, options = {}) {
  const {
    headers,
    body,
    baseUrl = BASE_URL,
    credentials = "include",
    ...otherOptions
  } = options;
  const method = (otherOptions.method || "GET").toUpperCase();
  const requestHeaders = { ...headers };

  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    requestHeaders["X-CSRF-Token"] = await fetchCsrfToken();
  }

  const isBodyInit =
    typeof body === "string" ||
    (typeof FormData !== "undefined" && body instanceof FormData) ||
    (typeof Blob !== "undefined" && body instanceof Blob) ||
    (typeof URLSearchParams !== "undefined" &&
      body instanceof URLSearchParams) ||
    (typeof ArrayBuffer !== "undefined" &&
      (body instanceof ArrayBuffer || ArrayBuffer.isView(body))) ||
    (typeof ReadableStream !== "undefined" && body instanceof ReadableStream);
  const isJsonBody = body !== undefined && body !== null && !isBodyInit;

  const response = await fetch(`${baseUrl}/${path.replace(/^\/+/, "")}`, {
    ...otherOptions,
    credentials,
    headers: {
      Accept: "application/json",
      ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
      ...requestHeaders,
    },
    body: isJsonBody ? JSON.stringify(body) : body,
  });

  const contentType = response.headers.get("content-type") || "";
  const responseBody =
    response.status === 204
      ? null
      : contentType.includes("application/json")
        ? await response.json()
        : await response.text();

  if (!response.ok) {
    const message =
      responseBody?.message ||
      responseBody?.error ||
      `Request failed: ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.details = responseBody;
    throw error;
  }

  return responseBody || null;
}
