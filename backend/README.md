API for adding and searching properties (in-memory)

Assumptions

- `address` can be either a string or an object. If object, it should include `suburb`.
- `salePrice` is a number (AUD). All comparisons are exact to 0.01 tolerance.

Endpoints

- POST /properties
  - Body: `{ address, salePrice, description? }`
  - Returns created property
- GET /properties?suburb=optional
  - Returns properties; each result includes `relationToSuburbAvg` with values `above|below|equal|no-avg` and `suburbAvg`.

Scaling considerations (millions of properties)

- Move storage to a real database (Postgres, MongoDB) and index `suburb`.
- Compute suburb aggregates via database aggregation queries or maintain precomputed aggregates (cache or materialized views) to avoid O(N) scans.
- Add pagination to the GET endpoint and rate limiting.
- Use horizontal scaling for the API layer; use caching (Redis) for suburb averages and hot queries.
- Use background workers to recalc suburb aggregates when ingesting high volumes.

Run locally

```
cd backend
npm install
npm test
npm start
```
