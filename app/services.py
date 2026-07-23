from collections import defaultdict

from app.database import SessionLocal, Inventory, Product, Warehouse
from app.models import AllocationResult
from app.schemas import OrderRequest, Priority
from app.utils import calculate_distance

AVERAGE_SPEED = 60  # km/h
COST_PER_KM = 5000  # Rial/km


class AllocationService:

    def __init__(self):
        self.db = SessionLocal()

    def allocate(self, order: OrderRequest) -> list[AllocationResult]:
        available: list[AllocationResult] = []
        self.db.expire_all()

        skus = [item.sku for item in order.items]
        required = {item.sku: item.quantity for item in order.items}

        products = (
            self.db.query(Product)
            .filter(Product.sku.in_(skus))
            .all()
        )
        product_by_sku = {product.sku: product for product in products}

        missing = [sku for sku in skus if sku not in product_by_sku]
        if missing:
            return []

        product_ids = [product_by_sku[sku].id for sku in skus]
        id_to_sku = {product.id: product.sku for product in products}

        inventories = (
            self.db.query(Inventory)
            .filter(Inventory.product_id.in_(product_ids))
            .all()
        )

        stock_by_warehouse: dict[int, dict[str, int]] = defaultdict(dict)
        for inventory in inventories:
            sku = id_to_sku[inventory.product_id]
            stock_by_warehouse[inventory.warehouse_id][sku] = inventory.quantity

        warehouses = self.db.query(Warehouse).all()

        for warehouse in warehouses:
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

            score = 100
            score -= distance * 0.1
            score -= time * 0.5
            score -= cost / 100000
            score = max(score, 0)

            available.append(
                AllocationResult(
                    warehouse,
                    distance,
                    cost,
                    time,
                    score,
                )
            )

        if order.priority == Priority.FASTEST:
            available.sort(key=lambda result: result.time)
        else:
            available.sort(key=lambda result: result.cost)

        return available

    @staticmethod
    def _can_fulfill_all(stock: dict[str, int], required: dict[str, int]) -> bool:
        return all(stock.get(sku, 0) >= quantity for sku, quantity in required.items())
