# Smart Warehouse Routing

A demo logistics application that ranks Iranian warehouses for a multi-item order. It checks inventory, estimates straight-line distance, delivery time, and shipping cost, then records the order and reserves the selected stock.

The project includes a FastAPI API and a Persian-language React operations console with an interactive map.

## Contributors

- Alireza Teymuri
- Mobin Baratian

This project was made for the ICT Challenge.

## Features

- Rank warehouses that can fulfill every item in a cart by fastest or cheapest priority.
- Estimate distance with the Haversine formula, delivery time, and cost.
- Record orders and deduct inventory in a database transaction.
- Browse products, warehouses, stock, and order history.
- Use a local SQLite database by default, or provide a `DATABASE_URL` for another SQLAlchemy-supported database.

## Stack

- **API:** Python, FastAPI, SQLAlchemy, Pydantic
- **Database:** SQLite by default
- **Web app:** React, TypeScript, Vite, Tailwind CSS, Leaflet

## Requirements

- Python 3.10 or later
- Node.js 20.19+ or 22.12+
- npm

## Run locally

From the repository root:

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
python -m pip install -r requirements.txt
python seed.py
# To intentionally replace the database with demo data instead:
python seed.py --reset
uvicorn app.main:app --reload
```

The API is at <http://127.0.0.1:8000>, with interactive documentation at <http://127.0.0.1:8000/docs>.

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. Vite forwards `/api` requests to the backend at port 8000.

To serve the built web app from FastAPI:

```bash
cd frontend
npm ci
npm run build
cd ..
uvicorn app.main:app
```

Then open <http://127.0.0.1:8000/>.

## Configuration and sample data

The app creates `sqlite.db` in the repository root on first run. Set `DATABASE_URL` to override it, for example:

```bash
DATABASE_URL=sqlite:////absolute/path/to/warehouse.db uvicorn app.main:app --reload
```

`python seed.py` adds any missing demo products, warehouses, and inventory without deleting existing data. It leaves existing inventory quantities intact. Use `python seed.py --reset` only when you intentionally want to delete and recreate all tables and sample data. The SQLite database is ignored by Git.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api` | Health check |
| GET | `/api/products` | Product catalog |
| GET | `/api/warehouses` | Warehouses and current inventory |
| GET | `/api/orders` | Recent orders |
| POST | `/api/allocate` | Rank warehouses, create an order, and reserve stock |

Example request to `POST /api/allocate`:

```json
{
  "items": [
    { "sku": "PS5", "quantity": 1 },
    { "sku": "HP01", "quantity": 2 }
  ],
  "latitude": 35.6892,
  "longitude": 51.389,
  "priority": "fastest"
}
```

Priority must be `fastest` or `cheapest`. Coordinates are validated against latitude and longitude ranges. A request reserves all requested items from one warehouse; insufficient or concurrently changed stock returns a conflict response.

## Project layout

```text
app/                  FastAPI routes, schemas, database models, allocation logic
frontend/             React operations console
presentation/          English and Persian project presentations
seed.py                Recreate the local demo database
requirements.txt       Python dependencies
```

## Notes

This is an educational/demo project. Its cost and travel time are estimates based on straight-line distance and fixed assumptions, not live carrier quotes, road routes, or delivery guarantees. The default SQLite setup is intended for local use and demos.

The API has no authentication or authorization. Keep it bound to localhost or an otherwise trusted private development network. Do not expose it publicly or use it as an operational service until access control and production security controls are implemented.
