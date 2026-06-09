// tests/booking-crud.test.js
// Tests for POST /booking, PUT /booking/:id, PATCH /booking/:id, DELETE /booking/:id

const { api, getToken } = require("../utils/api");
const { ADMIN_USERNAME, ADMIN_PASSWORD, DEFAULT_BOOKING } = require("../config/config");

// Token shared across update/delete tests
let token;
let bookingId;

beforeAll(async () => {
  token = await getToken(ADMIN_USERNAME, ADMIN_PASSWORD);
});

// ── CREATE ────────────────────────────────────────────────────────────────────

describe("Create Booking — POST /booking", () => {
  test("returns 200 with bookingid and full booking object", async () => {
    const { status, body } = await api.post("/booking", DEFAULT_BOOKING);

    expect(status).toBe(200);
    expect(body).toHaveProperty("bookingid");
    expect(typeof body.bookingid).toBe("number");
    expect(body).toHaveProperty("booking");
    expect(body.booking.firstname).toBe(DEFAULT_BOOKING.firstname);
    expect(body.booking.lastname).toBe(DEFAULT_BOOKING.lastname);
    expect(body.booking.totalprice).toBe(DEFAULT_BOOKING.totalprice);
    expect(body.booking.depositpaid).toBe(DEFAULT_BOOKING.depositpaid);
    expect(body.booking.bookingdates.checkin).toBe(DEFAULT_BOOKING.bookingdates.checkin);
    expect(body.booking.bookingdates.checkout).toBe(DEFAULT_BOOKING.bookingdates.checkout);
    expect(body.booking.additionalneeds).toBe(DEFAULT_BOOKING.additionalneeds);

    // Store for later tests
    bookingId = body.bookingid;
  });

  test("creates booking without additionalneeds field", async () => {
    const payload = { ...DEFAULT_BOOKING };
    delete payload.additionalneeds;

    const { status, body } = await api.post("/booking", payload);

    expect(status).toBe(200);
    expect(body).toHaveProperty("bookingid");
  });

  test("creates booking with depositpaid = false", async () => {
    const payload = { ...DEFAULT_BOOKING, depositpaid: false };
    const { status, body } = await api.post("/booking", payload);

    expect(status).toBe(200);
    expect(body.booking.depositpaid).toBe(false);
  });

  test("creates booking with totalprice = 0", async () => {
    const payload = { ...DEFAULT_BOOKING, totalprice: 0 };
    const { status, body } = await api.post("/booking", payload);

    expect(status).toBe(200);
    expect(body.booking.totalprice).toBe(0);
  });

  test("returns 500 when required fields are missing", async () => {
    const { status } = await api.post("/booking", { firstname: "Only" });
    expect([400, 500]).toContain(status);
  });

  test("returns 500 when bookingdates are missing", async () => {
    const payload = { ...DEFAULT_BOOKING };
    delete payload.bookingdates;

    const { status } = await api.post("/booking", payload);
    expect([400, 500]).toContain(status);
  });
});

// ── UPDATE (full) ─────────────────────────────────────────────────────────────

describe("Update Booking — PUT /booking/:id", () => {
  let updateBookingId;

  beforeAll(async () => {
    const { body } = await api.post("/booking", DEFAULT_BOOKING);
    updateBookingId = body.bookingid;
  });

  const updatedPayload = {
    firstname: "James",
    lastname: "Smith",
    totalprice: 222,
    depositpaid: false,
    bookingdates: {
      checkin: "2024-03-01",
      checkout: "2024-03-10",
    },
    additionalneeds: "Lunch",
  };

  test("returns 200 and updated booking when authenticated with token cookie", async () => {
    const { status, body } = await api.put(
      `/booking/${updateBookingId}`,
      updatedPayload,
      { token }
    );

    expect(status).toBe(200);
    expect(body.firstname).toBe(updatedPayload.firstname);
    expect(body.lastname).toBe(updatedPayload.lastname);
    expect(body.totalprice).toBe(updatedPayload.totalprice);
    expect(body.depositpaid).toBe(updatedPayload.depositpaid);
    expect(body.bookingdates.checkin).toBe(updatedPayload.bookingdates.checkin);
    expect(body.bookingdates.checkout).toBe(updatedPayload.bookingdates.checkout);
    expect(body.additionalneeds).toBe(updatedPayload.additionalneeds);
  });

  test("returns 403 when no token is provided", async () => {
    const { status } = await api.put(`/booking/${updateBookingId}`, updatedPayload);
    expect(status).toBe(403);
  });

  test("returns 403 with an invalid token", async () => {
    const { status } = await api.put(
      `/booking/${updateBookingId}`,
      updatedPayload,
      { token: "invalidtoken123" }
    );
    expect(status).toBe(403);
  });

  test("returns 405 for non-existent booking ID", async () => {
    const { status } = await api.put("/booking/9999999", updatedPayload, { token });
    expect([404, 405]).toContain(status);
  });

  test("returns error when required fields are missing in PUT payload", async () => {
    const { status } = await api.put(
      `/booking/${updateBookingId}`,
      { firstname: "Incomplete" },
      { token }
    );
    expect([400, 500]).toContain(status);
  });
});

// ── PARTIAL UPDATE ────────────────────────────────────────────────────────────

describe("Partial Update Booking — PATCH /booking/:id", () => {
  let patchBookingId;

  beforeAll(async () => {
    const { body } = await api.post("/booking", DEFAULT_BOOKING);
    patchBookingId = body.bookingid;
  });

  test("updates only firstname with valid token", async () => {
    const { status, body } = await api.patch(
      `/booking/${patchBookingId}`,
      { firstname: "PatchedName" },
      { token }
    );

    expect(status).toBe(200);
    expect(body.firstname).toBe("PatchedName");
    // Other fields should remain unchanged
    expect(body.lastname).toBe(DEFAULT_BOOKING.lastname);
  });

  test("updates only totalprice with valid token", async () => {
    const { status, body } = await api.patch(
      `/booking/${patchBookingId}`,
      { totalprice: 999 },
      { token }
    );

    expect(status).toBe(200);
    expect(body.totalprice).toBe(999);
  });

  test("updates only bookingdates.checkin", async () => {
    const { status, body } = await api.patch(
      `/booking/${patchBookingId}`,
      { bookingdates: { checkin: "2024-06-01", checkout: "2024-06-10" } },
      { token }
    );

    expect(status).toBe(200);
    expect(body.bookingdates.checkin).toBe("2024-06-01");
  });

  test("updates additionalneeds field", async () => {
    const { status, body } = await api.patch(
      `/booking/${patchBookingId}`,
      { additionalneeds: "Dinner" },
      { token }
    );

    expect(status).toBe(200);
    expect(body.additionalneeds).toBe("Dinner");
  });

  test("returns 403 when no token is provided", async () => {
    const { status } = await api.patch(`/booking/${patchBookingId}`, {
      firstname: "Unauthorized",
    });
    expect(status).toBe(403);
  });

  test("returns 403 with an invalid token", async () => {
    const { status } = await api.patch(
      `/booking/${patchBookingId}`,
      { firstname: "Hacker" },
      { token: "badtoken" }
    );
    expect(status).toBe(403);
  });
});

// ── DELETE ────────────────────────────────────────────────────────────────────

describe("Delete Booking — DELETE /booking/:id", () => {
  let deleteBookingId;

  beforeEach(async () => {
    // Fresh booking for each delete test
    const { body } = await api.post("/booking", DEFAULT_BOOKING);
    deleteBookingId = body.bookingid;
  });

  test("returns 201 when booking is deleted with valid token", async () => {
    const { status } = await api.delete(`/booking/${deleteBookingId}`, { token });
    expect(status).toBe(201);
  });

  test("booking is no longer accessible after deletion", async () => {
    await api.delete(`/booking/${deleteBookingId}`, { token });
    const { status } = await api.get(`/booking/${deleteBookingId}`);
    expect(status).toBe(404);
  });

  test("returns 403 when no token is provided", async () => {
    const { status } = await api.delete(`/booking/${deleteBookingId}`);
    expect(status).toBe(403);
  });

  test("returns 403 with an invalid token", async () => {
    const { status } = await api.delete(`/booking/${deleteBookingId}`, {
      token: "invalidtoken",
    });
    expect(status).toBe(403);
  });

  test("returns 405 when deleting a non-existent booking ID", async () => {
    const { status } = await api.delete("/booking/9999999", { token });
    expect([404, 405]).toContain(status);
  });
});
