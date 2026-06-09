// newman.config.js
// Run the Postman collection via Newman (CLI runner for Postman)
// Usage: npx newman run postman/Restful-Booker.postman_collection.json \
//          --environment postman/Restful-Booker.postman_environment.json \
//          --reporters cli,htmlextra \
//          --reporter-htmlextra-export reports/report.html

module.exports = {
  collection: "./postman/Restful-Booker.postman_collection.json",
  environment: "./postman/Restful-Booker.postman_environment.json",
  reporters: ["cli", "htmlextra"],
  reporter: {
    htmlextra: {
      export: "./reports/newman-report.html",
      title: "Restful Booker API Test Report",
      browserTitle: "Restful Booker Tests",
      showOnlyFails: false,
      darkTheme: false,
    },
  },
  delayRequest: 300,     // ms between requests — avoids rate limiting
  timeoutRequest: 10000, // ms per request timeout
  bail: false,           // continue running after a failure
  insecure: false,
};
