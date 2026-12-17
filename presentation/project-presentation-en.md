# Smart Warehouse Routing

## Project overview

Smart Warehouse Routing is a demo application for choosing a warehouse that can fulfill a multi-item order. It ranks eligible warehouses by estimated delivery time or cost, records the order, and reserves stock from the selected warehouse.

## User flow

1. Select products and quantities.
2. Choose a destination and whether to prioritize speed or cost.
3. Review the recommended warehouse and alternatives on the map.
4. The API records the order and deducts stock in one transaction.

## Architecture

- **FastAPI** exposes the product, warehouse, order, and allocation endpoints.
- **SQLAlchemy** stores products, warehouses, inventory, and order lines.
- **AllocationService** filters warehouses by complete cart availability, then ranks them using distance, estimated time, and cost.
- **React and TypeScript** provide the operations console; Leaflet displays destinations and warehouse options.

The default database is a local SQLite file. Database sessions are short-lived. Inventory deductions use conditional updates within the order transaction; requests that encounter changed stock receive a conflict response.

## Demo assumptions and limits

- Distance is calculated as a straight-line Haversine distance, not a road route.
- Delivery time and cost use fixed demo assumptions and do not represent carrier quotes or guarantees.
- An order must be fulfilled by one warehouse; items are not split across locations.
- The project has no authentication and is intended for local demos and educational use, not deployment as-is for real orders.

## Local demo

Follow the setup steps in the repository [README](../README.md). The seed script recreates the local database with sample products, warehouses, and inventory.
