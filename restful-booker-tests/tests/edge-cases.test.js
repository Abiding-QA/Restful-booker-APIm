// tests/edge-cases.test.js
// Edge cases: boundary values, special characters, content negotiation, concurrency.

const { api, getToken } = require("../utils/api");
const { ADMIN_USERNAME, ADMIN_PASSWORD, DEFAULT_BOOKING } = require("../config/config");

let token;

beforeAll(async () => {
  token = await getToken(ADMIN_USERNAME, ADMIN_PASSWORD);
});

// ── Data boundary tests ───────────────────────────────────────────────────────

describe("Boundary & Data Validation", () => {
  test("creates booking with very large totalprice", async () => {
    const { status, body } = await api.post("/booking", {
      ...DEFAULT_BOOKING,
      totalprice: 99999999,
    });

    expect(status).toBe(200);
    expect(body.booking.totalprice).toBe(99999999);
  });

  test("creates booking with special characters in firstname", async () => {
    const { status, body } = await api.post("/booking", {
      ...DEFAULT_BOOKING,
      firstname: "Ólafur-Árni",
      lastname: "Ó'Brien",
    });

    expect(status).toBe(200);
    expect(body).toHaveProperty("bookingid");
  });

  test("creates booking with long additionalneeds string", async () => {
    const longString = "A".repeat(500);
    const { status } = await api.post("/booking", {
      ...DEFAULT_BOOKING,
      additionalneeds: longString,
    });

    expect([200, 400, 500]).toContain(status);
  });

  test("creates booking with same checkin and checkout date", async () => {
    const { status } = await api.post("/booking", {
      ...DEFAULT_BOOKING,
      bookingdates: { checkin: "2024-05-01", checkout: "2024-05-01" },
    });

    expect([200, 400]).toContain(status);
  });

  test("handles checkout date before checkin date", async () => {
    const { status } = await api.post("/booking", {
      ...DEFAULT_BOOKING,
      bookingdates: { checkin: "2024-12-31", checkout: "2024-01-01" },
    });

    // API may accept or reject — just should not crash
    expect([200, 400, 500]).toContain(status);
  });
});

// ── Content negotiation ───────────────────────────────────────────────────────

describe("Content Negotiation", () => {
  test("GET /booking accepts application/json header", async () => {
    const { status } = await api.get("/booking", {
      headers: { Accept: "application/json" },
    });

    expect(status).toBe(200);
  });

  test("GET /booking/:id returns JSON content type", async () => {
    const { body: list } = await api.get("/booking");
    const id = list[0]?.bookingid;

    if (!id) return;

    const { headers } = await api.get(`/booking/${id}`);
    const contentType = headers.get("content-type") || "";
    expect(contentType).toContain("application/json");
  });
});

// ── Concurrent requests ───────────────────────────────────────────────────────

describe("Concurrency", () => {
  test("handles 5 concurrent booking creations", async () => {
    const requests = Array.from({ length: 5 }, (_, i) =>
      api.post("/booking", {
        ...DEFAULT_BOOKING,
        firstname: `User${i}`,
      })
    );

    const results = await Promise.all(requests);

    results.forEach(({ status }) => {
      expect(status).toBe(200);
    });

    // All booking IDs should be unique
    const ids = results.map((r) => r.body.bookingid);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(5);
  });

  test("handles 3 concurrent GET /booking requests", async () => {
    const requests = Array.from({ length: 3 }, () => api.get("/booking"));
    const results = await Promise.all(requests);

    results.forEach(({ status }) => {
      expect(status).toBe(200);
    });
  });
});

// ── End-to-end flow ───────────────────────────────────────────────────────────

describe("End-to-End: Full Booking Lifecycle", () => {
  test("create → read → update → verify → delete → verify gone", async () => {
    // 1. Create
    const { body: created } = await api.post("/booking", DEFAULT_BOOKING);
    const id = created.bookingid;
    expect(id).toBeDefined();

    // 2. Read
    const { status: getStatus, body: fetched } = await api.get(`/booking/${id}`);
    expect(getStatus).toBe(200);
    expect(fetched.firstname).toBe(DEFAULT_BOOKING.firstname);

    // 3. Full update
    const updated = {
      ...DEFAULT_BOOKING,
      firstname: "E2E",
      lastname: "Test",
      totalprice: 777,
    };
    const { status: putStatus, body: putBody } = await api.put(
      `/booking/${id}`,
      updated,
      { token }
    );
    expect(putStatus).toBe(200);
    expect(putBody.firstname).toBe("E2E");

    // 4. Partial update
    const { status: patchStatus, body: patchBody } = await api.patch(
      `/booking/${id}`,
      { additionalneeds: "Late checkout" },
      { token }
    );
    expect(patchStatus).toBe(200);
    expect(patchBody.additionalneeds).toBe("Late checkout");

    // 5. Delete
    const { status: deleteStatus } = await api.delete(`/booking/${id}`, { token });
    expect(deleteStatus).toBe(201);

    // 6. Verify gone
    const { status: afterDelete } = await api.get(`/booking/${id}`);
    expect(afterDelete).toBe(404);
  });
});
