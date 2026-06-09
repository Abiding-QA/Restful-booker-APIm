// tests/booking.test.js
// Tests for GET /booking and GET /booking/:id — read operations.

const { api, getToken } = require("../utils/api");
const { ADMIN_USERNAME, ADMIN_PASSWORD, DEFAULT_BOOKING } = require("../config/config");

describe("Get Bookings — GET /booking", () => {
  let createdBookingId;

  // Create a booking before tests so we have known data
  beforeAll(async () => {
    const { body } = await api.post("/booking", DEFAULT_BOOKING);
    createdBookingId = body.bookingid;
  });

  // ── List all bookings ────────────────────────────────────────────────────────

  test("returns 200 with an array of booking IDs", async () => {
    const { status, body } = await api.get("/booking");

    expect(status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty("bookingid");
    expect(typeof body[0].bookingid).toBe("number");
  });

  test("each item in the list has only a bookingid field", async () => {
    const { body } = await api.get("/booking");
    body.forEach((item) => {
      expect(Object.keys(item)).toEqual(["bookingid"]);
    });
  });

  // ── Filter by firstname ──────────────────────────────────────────────────────

  test("filters bookings by firstname", async () => {
    const { status, body } = await api.get(
      `/booking?firstname=${DEFAULT_BOOKING.firstname}`
    );

    expect(status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
  });

  test("filters bookings by lastname", async () => {
    const { status, body } = await api.get(
      `/booking?lastname=${DEFAULT_BOOKING.lastname}`
    );

    expect(status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
  });

  // ── Filter by checkin / checkout dates ──────────────────────────────────────

  test("filters bookings by checkin date", async () => {
    const { status, body } = await api.get("/booking?checkin=2024-01-01");

    expect(status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
  });

  test("filters bookings by checkout date", async () => {
    const { status, body } = await api.get("/booking?checkout=2024-01-15");

    expect(status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
  });

  test("filters bookings by checkin and checkout range", async () => {
    const { status, body } = await api.get(
      "/booking?checkin=2024-01-01&checkout=2024-01-20"
    );

    expect(status).toBe(200);
    expect(Array.isArray(body)).toBe(true);
  });

  // ── Get single booking ───────────────────────────────────────────────────────

  test("GET /booking/:id returns 200 with full booking object", async () => {
    const { status, body } = await api.get(`/booking/${createdBookingId}`);

    expect(status).toBe(200);
    expect(body).toHaveProperty("firstname");
    expect(body).toHaveProperty("lastname");
    expect(body).toHaveProperty("totalprice");
    expect(body).toHaveProperty("depositpaid");
    expect(body).toHaveProperty("bookingdates");
    expect(body.bookingdates).toHaveProperty("checkin");
    expect(body.bookingdates).toHaveProperty("checkout");
  });

  test("GET /booking/:id returns correct data for the created booking", async () => {
    const { body } = await api.get(`/booking/${createdBookingId}`);

    expect(body.firstname).toBe(DEFAULT_BOOKING.firstname);
    expect(body.lastname).toBe(DEFAULT_BOOKING.lastname);
    expect(body.totalprice).toBe(DEFAULT_BOOKING.totalprice);
    expect(body.depositpaid).toBe(DEFAULT_BOOKING.depositpaid);
    expect(body.bookingdates.checkin).toBe(DEFAULT_BOOKING.bookingdates.checkin);
    expect(body.bookingdates.checkout).toBe(DEFAULT_BOOKING.bookingdates.checkout);
    expect(body.additionalneeds).toBe(DEFAULT_BOOKING.additionalneeds);
  });

  test("GET /booking/:id returns 404 for a non-existent booking", async () => {
    const { status } = await api.get("/booking/9999999");
    expect(status).toBe(404);
  });
});
