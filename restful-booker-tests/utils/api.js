// utils/api.js
// Reusable HTTP helpers for the Restful Booker test suite

const fetch = require("node-fetch");
const { BASE_URL, TIMEOUT } = require("../config/config");

/**
 * Generic request wrapper with timeout support.
 */
async function request(method, path, { body, headers = {}, token } = {}) {
  const defaultHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (token) {
    defaultHeaders["Cookie"] = `token=${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: { ...defaultHeaders, ...headers },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let responseBody = null;
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      responseBody = await response.json();
    } else {
      responseBody = await response.text();
    }

    return { status: response.status, body: responseBody, headers: response.headers };
  } finally {
    clearTimeout(timer);
  }
}

// ── Convenience methods ────────────────────────────────────────────────────────

const api = {
  get: (path, opts) => request("GET", path, opts),
  post: (path, body, opts) => request("POST", path, { body, ...opts }),
  put: (path, body, opts) => request("PUT", path, { body, ...opts }),
  patch: (path, body, opts) => request("PATCH", path, { body, ...opts }),
  delete: (path, opts) => request("DELETE", path, opts),
};

// ── Auth shortcut ──────────────────────────────────────────────────────────────

/**
 * Obtain a token using username + password.
 * Returns the token string or throws if auth fails.
 */
async function getToken(username, password) {
  const { status, body } = await api.post("/auth", { username, password });
  if (status !== 200 || !body.token) {
    throw new Error(`Auth failed: ${JSON.stringify(body)}`);
  }
  return body.token;
}

module.exports = { api, getToken };
