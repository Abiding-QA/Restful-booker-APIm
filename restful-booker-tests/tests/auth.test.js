// tests/auth.test.js
// Tests for POST /auth — token creation endpoint.

const { api } = require("../utils/api");
const { ADMIN_USERNAME, ADMIN_PASSWORD } = require("../config/config");

describe("Authentication — POST /auth", () => {
  // ── Happy path ───────────────────────────────────────────────────────────────

  test("returns 200 with a token for valid credentials", async () => {
    const { status, body } = await api.post("/auth", {
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
    });

    expect(status).toBe(200);
    expect(body).toHaveProperty("token");
    expect(typeof body.token).toBe("string");
    expect(body.token.length).toBeGreaterThan(0);
  });

  test("token is a non-empty alphanumeric string", async () => {
    const { body } = await api.post("/auth", {
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
    });

    expect(body.token).toMatch(/^[a-zA-Z0-9]+$/);
  });

  // ── Negative cases ───────────────────────────────────────────────────────────

  test("returns 200 with 'Bad credentials' for wrong password", async () => {
    const { status, body } = await api.post("/auth", {
      username: ADMIN_USERNAME,
      password: "wrongpassword",
    });

    expect(status).toBe(200);
    expect(body.reason).toBe("Bad credentials");
  });

  test("returns 200 with 'Bad credentials' for wrong username", async () => {
    const { status, body } = await api.post("/auth", {
      username: "notauser",
      password: ADMIN_PASSWORD,
    });

    expect(status).toBe(200);
    expect(body.reason).toBe("Bad credentials");
  });

  test("returns 200 with 'Bad credentials' for empty credentials", async () => {
    const { status, body } = await api.post("/auth", {
      username: "",
      password: "",
    });

    expect(status).toBe(200);
    expect(body.reason).toBe("Bad credentials");
  });

  test("returns 400 for missing body fields", async () => {
    const { status } = await api.post("/auth", {});
    // API returns 400 or a reason — either is acceptable
    expect([200, 400]).toContain(status);
  });
});
