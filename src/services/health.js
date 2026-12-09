import { apiRequest } from "./api";

export function getApiHealth(options = {}) {
  return apiRequest("/pings", options);
}
