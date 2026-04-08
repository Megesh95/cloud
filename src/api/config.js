const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "";

// Guard against common env mistakes like trailing commas/spaces.
export const API_BASE_URL = rawBaseUrl.trim().replace(/,+$/, "").replace(/\/+$/, "");

if (!API_BASE_URL) {
  console.warn("API base URL is not set. Add VITE_API_BASE_URL or VITE_API_URL in .env");
}

export function buildApiUrl(path = "") {
  if (!path) return API_BASE_URL;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
