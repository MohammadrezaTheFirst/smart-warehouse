from collections import defaultdict

from app.database import Inventory, Product, SessionLocal, Warehouse
from app.models import AllocationResult
from app.schemas import OrderRequest, Priority
from app.utils import calculate_distance

AVERAGE_SPEED = 60  # km/h
COST_PER_KM = 5000  # Rial/km


class AllocationService:
    def allocate(self, order: OrderRequest) -> list[AllocationResult]:
        skus = [item.sku for item in order.items]
        required = {item.sku: item.quantity for item in order.items}
        available: list[AllocationResult] = []

        # A short-lived session avoids holding a connection for the app's lifetime.
        with SessionLocal() as db:
            products = db.query(Product).filter(Product.sku.in_(skus)).all()
            product_by_sku = {product.sku: product for product in products}
            if any(sku not in product_by_sku for sku in skus):
                return []

            product_ids = [product_by_sku[sku].id for sku in skus]
            id_to_sku = {product.id: product.sku for product in products}
            inventories = db.query(Inventory).filter(Inventory.product_id.in_(product_ids)).all()

            stock_by_warehouse: dict[int, dict[str, int]] = defaultdict(dict)
            for inventory in inventories:
                stock_by_warehouse[inventory.warehouse_id][id_to_sku[inventory.product_id]] = inventory.quantity

            for warehouse in db.query(Warehouse).all():
                stock = stock_by_warehouse.get(warehouse.id, {})
                if not self._can_fulfill_all(stock, required):
                    continue

                distance = calculate_distance(
                    warehouse.latitude,
                    warehouse.longitude,
                    order.latitude,
                    order.longitude,
                )
                cost = distance * COST_PER_KM
                time = (distance / AVERAGE_SPEED) * warehouse.traffic_factor
                score = max(100 - distance * 0.1 - time * 0.5 - cost / 100000, 0)
                available.append(AllocationResult(warehouse, distance, cost, time, score))

        sort_key = (lambda result: result.time) if order.priority == Priority.FASTEST else (lambda result: result.cost)
        available.sort(key=sort_key)
        return available

    @staticmethod
    def _can_fulfill_all(stock: dict[str, int], required: dict[str, int]) -> bool:
        return all(stock.get(sku, 0) >= quantity for sku, quantity in required.items())
