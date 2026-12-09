import { API_ROOT_URL, apiRequest } from "./api";

function encodeFilename(filename) {
  return filename.split("/").map(encodeURIComponent).join("/");
}

export function createDirectUpload(blob, options = {}) {
  return apiRequest("/rails/active_storage/direct_uploads", {
    ...options,
    baseUrl: API_ROOT_URL,
    method: "POST",
    body: { blob },
  });
}

export function uploadToDisk(encodedToken, file, options = {}) {
  return apiRequest(
    `/rails/active_storage/disk/${encodeURIComponent(encodedToken)}`,
    {
      ...options,
      baseUrl: API_ROOT_URL,
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        ...options.headers,
      },
      body: file,
    },
  );
}

export function getDiskUrl(encodedKey, filename) {
  return `${API_ROOT_URL}/rails/active_storage/disk/${encodeURIComponent(encodedKey)}/${encodeFilename(filename)}`;
}

export function getBlobUrl(signedId, filename, mode = "redirect") {
  return `${API_ROOT_URL}/rails/active_storage/blobs/${mode}/${encodeURIComponent(signedId)}/${encodeFilename(filename)}`;
}

export function getBlobProxyUrl(signedId, filename) {
  return getBlobUrl(signedId, filename, "proxy");
}

export function getBlobDirectUrl(signedId, filename) {
  return `${API_ROOT_URL}/rails/active_storage/blobs/${encodeURIComponent(signedId)}/${encodeFilename(filename)}`;
}

export function getRepresentationUrl(
  signedBlobId,
  variationKey,
  filename,
  mode = "redirect",
) {
  return `${API_ROOT_URL}/rails/active_storage/representations/${mode}/${encodeURIComponent(signedBlobId)}/${encodeURIComponent(variationKey)}/${encodeFilename(filename)}`;
}

export function getRepresentationProxyUrl(
  signedBlobId,
  variationKey,
  filename,
) {
  return getRepresentationUrl(signedBlobId, variationKey, filename, "proxy");
}

export function getRepresentationDirectUrl(
  signedBlobId,
  variationKey,
  filename,
) {
  return `${API_ROOT_URL}/rails/active_storage/representations/${encodeURIComponent(signedBlobId)}/${encodeURIComponent(variationKey)}/${encodeFilename(filename)}`;
}
