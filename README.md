# Restful Booker API — Full Test Suite

A complete API test suite for [Restful Booker](https://restful-booker.herokuapp.com).

Two test runners included — use either or both:

| Runner | Files | Tests / Requests | Use when |
|---|---|---|---|
| **Jest** (Node.js) | `tests/*.test.js` | 48 tests | CI pipelines, code-level assertions |
| **Postman / Newman** | `postman/` | 17 requests, 44 assertions | Manual exploration, team sharing, HTML reports |

---

## Project Structure

```
restful-booker-tests/
├── .github/
│   └── workflows/
│       ├── ci.yml              # Jest CI — runs on push / PR / daily
│       └── newman.yml          # Newman CI — runs Postman collection
├── config/
│   └── config.js               # Base URL, credentials, default payload
├── postman/
│   ├── Restful-Booker.postman_collection.json   # 17-request collection
│   └── Restful-Booker.postman_environment.json  # Environment variables
├── tests/
│   ├── health.test.js          # GET /ping
│   ├── auth.test.js            # POST /auth
│   ├── booking.test.js         # GET /booking, GET /booking/:id
│   ├── booking-crud.test.js    # POST, PUT, PATCH, DELETE
│   └── edge-cases.test.js      # Boundary values, concurrency, E2E lifecycle
├── utils/
│   └── api.js                  # HTTP helpers + getToken()
├── newman.config.js            # Newman programmatic config
├── .gitignore
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Install
```bash
git clone https://github.com/YOUR_USERNAME/restful-booker-tests.git
cd restful-booker-tests
npm install
```

---

## Jest — Run Tests

```bash
# All 48 tests
npm test

# Individual suites
npm run test:health     # GET /ping
npm run test:auth       # POST /auth
npm run test:booking    # GET /booking + GET /booking/:id
npm run test:crud       # POST / PUT / PATCH / DELETE
npm run test:edge       # Boundary, concurrency, E2E lifecycle
npm run test:verbose    # All tests with detailed output
```

---

## Postman — Run Collection

### Option A — Postman UI
1. Open Postman
2. **Import** → `postman/Restful-Booker.postman_collection.json`
3. **Import** → `postman/Restful-Booker.postman_environment.json`
4. Select **Restful Booker — Environment** from the environment dropdown
5. Open the collection and click **Run collection**

> Run folders **in order** (Auth first) — the token and booking ID are stored automatically by pre-request scripts and passed to subsequent requests via environment variables.

### Option B — Newman CLI
```bash
# Install Newman globally
npm install -g newman newman-reporter-htmlextra

# Run with CLI output
npm run postman

# Run with HTML report saved to reports/newman-report.html
npm run postman:report
```

### Option C — Run everything (Jest + Newman)
```bash
npm run test:all
```

---

## Postman Collection Coverage

| Folder | Requests | Pre-request Scripts | Assertions |
|---|---|---|---|
| 1 — Health Check | 1 | — | 3 |
| 2 — Auth | 2 | ✅ | 7 |
| 3 — Bookings (Read) | 4 | ✅ | 13 |
| 4 — Create Booking | 2 | ✅ | 5 |
| 5 — Update (Full PUT) | 2 | ✅ | 5 |
| 6 — Partial Update (PATCH) | 3 | ✅ | 7 |
| 7 — Delete | 3 | ✅ | 4 |
| **Total** | **17** | **9 scripts** | **44 assertions** |

**What each assertion type covers:**
- ✅ Status codes (200, 201, 403, 404, 500)
- ✅ Response schema (all required fields present, correct types)
- ✅ Body values (exact field values match sent payload)
- ✅ Token format (alphanumeric, non-empty string)
- ✅ Date format (regex: `YYYY-MM-DD`)
- ✅ Auth guards (403 on every mutating endpoint without token)
- ✅ Post-delete 404 verification

**Environment variables auto-managed:**

| Variable | Set by | Used by |
|---|---|---|
| `baseUrl` | You (default set) | All requests |
| `adminUsername` | You / pre-request script | POST /auth |
| `adminPassword` | You | POST /auth |
| `authToken` | Auth test script | PUT, PATCH, DELETE |
| `bookingId` | Create Booking test script | GET/:id, PUT, PATCH, DELETE |
| `checkinDate` | Create Booking pre-request | POST /booking body |
| `checkoutDate` | Create Booking pre-request | POST /booking body |

---

## Jest Coverage Summary

| File | Tests |
|---|---|
| health.test.js | 2 |
| auth.test.js | 6 |
| booking.test.js | 9 |
| booking-crud.test.js | 19 |
| edge-cases.test.js | 12 |
| **Total** | **48** |

---

## CI / CD

Both GitHub Actions workflows trigger on push, pull request, and daily schedule:

- **`.github/workflows/ci.yml`** — runs Jest on Node 18 and 20 in parallel
- **`.github/workflows/newman.yml`** — runs the Postman collection via Newman, uploads HTML report as an artifact

No extra setup needed — just push to GitHub.

---

## Configuration

Override via environment variables or edit `config/config.js`:

| Variable | Default | Description |
|---|---|---|
| `BASE_URL` | `https://restful-booker.herokuapp.com` | API base URL |
| `ADMIN_USERNAME` | `admin` | Auth username |
| `ADMIN_PASSWORD` | `password123` | Auth password |

---

## License

MIT
