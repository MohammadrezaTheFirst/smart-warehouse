# 🚚 Smart Warehouse Routing API

A FastAPI-based logistics optimization system that recommends the best warehouse for fulfilling customer orders based on inventory availability, geographical distance, delivery time, and logistics cost.

This project was developed as a solution for a logistics optimization challenge and follows clean architecture principles to make the allocation engine easy to extend and maintain.

---

## ✨ Features

* RESTful API built with FastAPI
* Warehouse inventory management
* Product lookup using SKU
* Automatic warehouse filtering based on inventory availability
* Geographical distance calculation (Haversine Formula)
* Delivery time estimation
* Logistics cost calculation
* Route Optimization Score
* Priority-based allocation (Fastest / Cheapest)
* SQLite database using SQLAlchemy ORM
* Modular architecture following Separation of Responsibilities

---

## 🛠 Tech Stack

* Python 3.14
* FastAPI
* SQLAlchemy
* SQLite
* Pydantic
* Uvicorn

---

## 📂 Project Structure

```
smart-warehouse/
│
├── app/
│   ├── database.py      # Database models and SQLAlchemy configuration
│   ├── main.py          # FastAPI application
│   ├── models.py        # Domain models
│   ├── routes.py        # API endpoints
│   ├── schemas.py       # Request/Response schemas
│   ├── services.py      # Allocation engine
│   └── utils.py         # Utility functions (distance calculation)
│
├── requirements.txt
└── README.md
```

---

## 🏗 Architecture

The project follows a layered architecture.

```
Client
   │
   ▼
FastAPI Routes
   │
   ▼
Allocation Service
   │
   ▼
SQLAlchemy
   │
   ▼
SQLite Database
```

Each layer has a single responsibility:

* **Routes** receive and validate requests.
* **Services** contain all allocation logic.
* **Database** manages persistence.
* **Schemas** validate API data.
* **Utilities** provide reusable helper functions.

---

## 📦 Database Design

The current version contains four main entities.

### Product

Stores product information.

```
Product
-------
id
sku
name
```

### Warehouse

Represents a physical warehouse.

```
Warehouse
---------
id
name
latitude
longitude
```

### Inventory

Connects warehouses to products.

```
Inventory
---------
warehouse_id
product_id
quantity
```

### Order

Represents a customer order.

```
Order
-----
product_id
quantity
destination
status
```

---

## 🚀 Allocation Workflow

The allocation engine follows these steps:

1. Receive customer order.
2. Find matching products by SKU.
3. Filter warehouses with sufficient inventory.
4. Calculate geographical distance.
5. Estimate delivery time.
6. Calculate logistics cost.
7. Compute Route Optimization Score.
8. Sort warehouses according to customer priority.
9. Return the best warehouse and alternative options.

---

## 🌍 Distance Calculation

The project uses the **Haversine Formula** to calculate the great-circle distance between the customer and each warehouse using latitude and longitude coordinates.

---

## 📈 Optimization Metrics

Every candidate warehouse is evaluated using:

* Distance
* Estimated delivery time
* Logistics cost
* Route Optimization Score

The API recommends the warehouse with the best overall result.

---

## 📡 API Endpoints

### Health Check

```
GET /
```

Response

```json
{
  "status": "Running"
}
```

---

### Allocate Order

```
POST /allocate
```

Example Request

```json
{
  "sku": "PS5",
  "quantity": 2,
  "latitude": 35.6892,
  "longitude": 51.3890,
  "priority": "fastest"
}
```

Example Response

```json
[
  {
    "WarehouseID": 1,
    "EstimatedDeliveryTime": 42.3,
    "TotalCost": 135000,
    "RouteOptimizationScore": 91.4
  }
]
```

---

## ▶ Running the Project

Clone the repository.

```bash
git clone <repository-url>
cd smart-warehouse
```

Create a virtual environment.

```bash
python -m venv .venv
```

Activate it.

Linux / macOS

```bash
source .venv/bin/activate
```

Windows

```powershell
.venv\Scripts\activate
```

Install dependencies.

```bash
pip install -r requirements.txt
```

Run the API.

```bash
uvicorn app.main:app --reload
```

Swagger UI

```
http://127.0.0.1:8000/docs
```

---

## 🎯 Design Principles

This project emphasizes:

* Separation of Responsibilities
* Single Responsibility Principle (SRP)
* Modular architecture
* Readable and maintainable code
* Extensible allocation engine

---

## 🚧 Roadmap

* Multiple products per order
* Multi-warehouse allocation
* Traffic-aware delivery estimation
* Time-window based optimization
* Warehouse combination comparison
* Real map API integration
* Route caching
* Performance improvements
* Historical traffic analysis

---

## 📄 License

This project is intended for educational purposes and logistics optimization research.
