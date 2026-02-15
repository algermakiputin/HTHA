# HTHA - Property Management System

A full-stack property management application with a React/Vite frontend and Node.js/Express backend using SQLite.

## Features

- **Add Properties**: Create new property listings with address, sale price, description, and suburb.
- **Search & Filter**: Search properties by suburb with pagination and sorting.
- **Suburb Analytics**: View average price per suburb and compare individual properties against the average.
- **Delete Properties**: Remove single properties or clear all listings.
- **Persistent Storage**: SQLite database for reliable data persistence.
- **API Validation**: Joi-based request validation with comprehensive error messages.
- **CORS Enabled**: Frontend and backend can run on different ports.

## Project Structure

```
htha/
├── backend/              # Node.js/Express API
│   ├── src/
│   │   ├── app.js       # Express app setup with middleware
│   │   ├── server.js    # Server entrypoint
│   │   ├── store.js     # SQLite store layer
│   │   ├── controllers/ # Route controllers
│   │   ├── routes/      # Route definitions
│   │   ├── middleware/  # Custom middleware
│   │   ├── validations/ # Joi schemas
│   │   └── utils/       # Helper functions
│   ├── tests/           # Jest test suite
│   ├── package.json
│   └── data/            # SQLite database
├── frontend/            # React/Vite app
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx  # Main app component
│   │   │   ├── components/
│   │   │   └── styles/
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
└── README.md
```

## Prerequisites

- **Node.js** 16+ (or 18+ LTS recommended)
- **npm** 8+

## Installation

### 1. Clone or navigate to the project

```bash
cd htha
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

## Running the Application

### Option A: Run Backend and Frontend in Separate Terminals (Recommended for Development)

#### Terminal 1: Start the Backend

```bash
cd backend
npm start
```

or with auto-reload (nodemon):

```bash
cd backend
npm run dev
```

The backend will start on `http://localhost:3000` by default.

#### Terminal 2: Start the Frontend

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173` (Vite default).

Once both are running, open your browser to `http://localhost:5173` and start managing properties!

### Option B: Backend Only (API Server)

If you only want to run the backend API:

```bash
cd backend
npm start
```

The API will be available at `http://localhost:3000/properties`.

## API Endpoints

### GET /properties

Retrieve all properties or search by suburb.

**Query Parameters:**

- `suburb` (optional): Filter by suburb name
- `page` (optional, default: 1): Page number for pagination
- `limit` (optional, default: 20, max: 100): Results per page
- `sortBy` (optional, default: 'id'): Sort field ('id', 'salePrice', 'createdAt')
- `order` (optional, default: 'asc'): Sort order ('asc', 'desc')

**Example:**

```bash
curl 'http://localhost:3000/properties?suburb=Bondi&page=1&limit=10&sortBy=salePrice&order=desc'
```

**Response:**

```json
{
  "count": 5,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "results": [
    {
      "id": 1,
      "address": { "street": "42 Ocean Drive", "suburb": "Bondi" },
      "salePrice": 850000,
      "relationToSuburbAvg": "above",
      "suburbAvg": 600000
    }
  ]
}
```

### POST /properties

Add a new property.

**Request Body:**

```json
{
  "address": {
    "street": "123 Main St",
    "suburb": "Bondi",
    "state": "NSW",
    "postcode": "2026"
  },
  "suburb": "Bondi",
  "salePrice": 750000,
  "description": "Beautiful beachfront property"
}
```

**Response:**

```json
{
  "id": 1,
  "address": {
    "street": "123 Main St",
    "suburb": "Bondi",
    "state": "NSW",
    "postcode": "2026"
  },
  "salePrice": 750000,
  "description": "Beautiful beachfront property",
  "suburb": "Bondi",
  "createdAt": "2026-02-15T10:30:00.000Z"
}
```

### DELETE /properties/:id

Delete a single property by ID.

**Example:**

```bash
curl -X DELETE http://localhost:3000/properties/1
```

**Response:** HTTP 204 (No Content)

### DELETE /properties

Delete all properties.

**Example:**

```bash
curl -X DELETE http://localhost:3000/properties
```

**Response:** HTTP 204 (No Content)

## Testing

### Run Backend Tests

```bash
cd backend
npm test
```

Tests use in-memory SQLite and cover:

- Adding properties with suburb
- Searching with pagination & sorting
- Computing suburb averages and relations
- Deleting single and all properties

## Environment Variables

### Backend

Create a `.env` file in the `backend/` directory (optional):

```env
PORT=3000
NODE_ENV=development
SQLITE_DB=./data/properties.sqlite
```

### Frontend

Create a `.env` file in the `frontend/` directory (optional):

```env
VITE_API_BASE=http://localhost:3000
```

If `VITE_API_BASE` is not set, it defaults to `http://localhost:3001`.

## Database

The backend uses SQLite with a single `properties` table:

```sql
CREATE TABLE properties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  addressText TEXT,
  addressJson TEXT,
  suburb TEXT,
  salePrice REAL,
  description TEXT,
  createdAt TEXT
);
```

The database file is stored at `backend/data/properties.sqlite` (created on first run).

For testing, an in-memory database is used (`process.env.SQLITE_DB=':memory:'`).

## Architecture & Scaling Considerations

### Current (In-Memory/SQLite)

- Single backend instance
- SQLite for persistence (suitable for ~1M records)
- In-memory suburb averages computed on each query

### For Millions of Properties

- **Database**: Migrate to PostgreSQL or MongoDB
- **Indexing**: Index on `suburb` column for fast filtering
- **Aggregations**: Use materialized views or precomputed tables for suburb averages
- **Caching**: Redis for caching suburb averages and hot queries
- **Pagination**: Already implemented to manage large result sets
- **Horizontal Scaling**: Load balance multiple API instances
- **Async Processing**: Use background workers (Bull, RabbitMQ) for bulk operations

See [backend/README.md](./backend/README.md) for more details.

## Production Deployment

### Backend

1. Set environment variables:

   ```bash
   export NODE_ENV=production
   export PORT=3000
   export SQLITE_DB=/var/data/properties.sqlite
   ```

2. Use a process manager (PM2, Systemd):

   ```bash
   pm2 start backend/src/server.js --name "htha-api"
   ```

3. Use a reverse proxy (Nginx) for:
   - HTTPS termination
   - Load balancing
   - Static file serving

### Frontend

1. Build the frontend:

   ```bash
   cd frontend
   npm run build
   ```

2. Serve `frontend/dist/` via Nginx or a CDN.

3. Set `VITE_API_BASE` to the production backend URL.

## Troubleshooting

### CORS Errors

If you see CORS errors in the browser console:

- Ensure the backend is running and CORS is enabled (`app.use(cors())` in `backend/src/app.js`)
- Check that `VITE_API_BASE` in the frontend matches the backend URL

### Port Already in Use

If port 3000 or 5173 is in use:

- **Backend**: Set `PORT` environment variable: `PORT=3001 npm start`
- **Frontend**: Vite will prompt for an alternative port or use `-- --port 5174`

### Database Locked

If you see "database is locked" errors:

- Ensure only one backend instance is running
- Check for stale processes: `lsof -i :3000`

## Contributing

Pull requests are welcome. For major changes, please open an issue first.

## License

MIT

## Summary

1. **Install** both `backend/` and `frontend/` dependencies via `npm install`.
2. **Run backend**: `cd backend && npm start` (port 3000).
3. **Run frontend**: `cd frontend && npm run dev` (port 5173).
4. **Access** the UI at `http://localhost:5173`.
5. **Test**: `cd backend && npm test`.

For questions or issues, check the individual `README.md` files in each folder.
