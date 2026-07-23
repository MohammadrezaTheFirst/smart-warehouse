# 🚚 Smart Warehouse Routing

A FastAPI logistics optimization system with a responsive operations console. Given a multi-item order and destination, it recommends the best Iranian warehouse by inventory, distance, ETA, and cost.

---

## ✨ Features

* RESTful API built with FastAPI
* Beautiful responsive web GUI (Allocate · Warehouses · Inventory · Orders)
* Interactive Iran map (Leaflet) for destinations and ranked hubs
* Multi-SKU cart allocation with fastest / cheapest priority
* Warehouse inventory management
* Geographical distance (Haversine), ETA, cost, and route score
* SQLite + SQLAlchemy

---

## 🛠 Tech Stack

**Backend:** Python · FastAPI · SQLAlchemy · SQLite · Pydantic · Uvicorn  
**Frontend:** React · TypeScript · Vite · Tailwind CSS · React Router · Leaflet

---

## 📂 Project Structure

```
smart-warehouse/
├── app/                 # FastAPI API
├── frontend/            # React operations console
├── seed.py              # Demo products + Iran warehouses
├── requirements.txt
└── README.md
```

---

## ▶ Running the project

### 1. Backend

```bash
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload
```

API docs: http://127.0.0.1:8000/docs  
API base: http://127.0.0.1:8000/api

If port 8000 is already taken on your machine, use another port (e.g. `--port 8002`) and point the Vite proxy in `frontend/vite.config.ts` at the same port.

### 2. Frontend (development)

```bash
cd frontend
npm install
npm run dev
```

Open http://127.0.0.1:5173 — Vite proxies `/api` to the backend.

### 3. Production-style (API serves the UI)

```bash
cd frontend && npm run build && cd ..
uvicorn app.main:app --reload
```

Then open http://127.0.0.1:8000/

---

## 📡 API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api` | Health check |
| GET | `/api/products` | Product catalog |
| GET | `/api/warehouses` | Warehouses + inventory |
| GET | `/api/orders` | Order history |
| POST | `/api/allocate` | Allocate order & decrement stock |

### Allocate example

```json
{
  "items": [
    { "sku": "PS5", "quantity": 1 },
    { "sku": "HP01", "quantity": 2 }
  ],
  "latitude": 35.6892,
  "longitude": 51.3890,
  "priority": "fastest"
}
```

---

## 🎯 Design Principles

* Separation of Responsibilities
* Modular allocation engine
* Presentation-ready ops UI for demos

---

## 📄 License

Educational / logistics optimization research.
