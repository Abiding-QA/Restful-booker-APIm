// config/config.js
// Central configuration for the Restful Booker test suite

const config = {
  BASE_URL: process.env.BASE_URL || "https://restful-booker.herokuapp.com",

  // Default admin credentials (as documented on the API)
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || "admin",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "password123",

  // Request timeout in ms
  TIMEOUT: 30000,

  // Default booking payload used as a template across tests
  DEFAULT_BOOKING: {
    firstname: "Jim",
    lastname: "Brown",
    totalprice: 111,
    depositpaid: true,
    bookingdates: {
      checkin: "2024-01-01",
      checkout: "2024-01-15",
    },
    additionalneeds: "Breakfast",
  },
};

module.exports = config;
