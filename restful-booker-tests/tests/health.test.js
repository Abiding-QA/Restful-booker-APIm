// tests/health.test.js
// Verifies the API is up and reachable before any other tests run.

const { api } = require("../utils/api");

describe("Health Check — /ping", () => {
  test("GET /ping returns 201 Created", async () => {
    const { status } = await api.get("/ping");
    expect(status).toBe(201);
  });

  test("GET /ping responds within 5 seconds", async () => {
    const start = Date.now();
    await api.get("/ping");
    expect(Date.now() - start).toBeLessThan(5000);
  });
});
