import { buildApiUrl } from "./config";

async function handleResponse(res) {
  const contentType = res.headers.get("content-type");
  const data =
    contentType && contentType.includes("application/json")
      ? await res.json()
      : null;

  if (!res.ok) {
    const message = data?.message || `Request failed with status ${res.status}`;
    throw new Error(`API Error: ${message}`);
  }

  return data;
}

async function postWithAuthPathFallback(primaryPath, fallbackPath, payload) {
  const makeRequest = async (path) =>
    fetch(buildApiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

  const primaryRes = await makeRequest(primaryPath);
  if (primaryRes.ok) return handleResponse(primaryRes);

  // Keep validation/auth errors from primary endpoint as-is.
  // Retry fallback only for likely routing/deployment mismatches.
  if ([400, 401, 409, 422].includes(primaryRes.status)) {
    return handleResponse(primaryRes);
  }

  const fallbackRes = await makeRequest(fallbackPath);
  if (fallbackRes.ok) return handleResponse(fallbackRes);

  // Prefer whichever error has clearer status for user feedback.
  if ([400, 401, 409, 422].includes(fallbackRes.status)) {
    return handleResponse(fallbackRes);
  }
  return handleResponse(primaryRes);
}

// Products
export async function fetchProducts() {
  const url = buildApiUrl("/api/products");
  console.log("Fetching from:", url);
  const res = await fetch(url);
  const data = await handleResponse(res);
  return data.products || [];
}

export async function fetchProductById(id) {
  const res = await fetch(buildApiUrl(`/api/products/${id}`));
  const data = await handleResponse(res);
  return data.product;
}

// Auth
export async function signup({ name, email, password }) {
  return postWithAuthPathFallback("/api/auth/signup", "/auth/signup", {
    name,
    email,
    password,
  });
}

export async function login({ email, password }) {
  return postWithAuthPathFallback("/api/auth/login", "/auth/login", {
    email,
    password,
  });
}

export async function fetchUserById({ userId, token }) {
  const res = await fetch(buildApiUrl(`/api/auth/users/${userId}`), {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  return handleResponse(res);
}

// Orders
export async function createOrder({ token, productId, quantity, shippingAddress }) {
  const res = await fetch(buildApiUrl("/api/orders"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: JSON.stringify({ productId, quantity, shippingAddress }),
  });
  return handleResponse(res);
}

export async function fetchOrderById({ token, orderId }) {
  const res = await fetch(buildApiUrl(`/api/orders/order/${orderId}`), {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  return handleResponse(res);
}

export async function fetchOrdersByUserId({ token, userId }) {
  const res = await fetch(buildApiUrl(`/api/orders/${userId}`), {
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
  return handleResponse(res);
}