from app.database import SessionLocal, Inventory, Product
from app.utils import calculate_distance


class AllocationService:

    def __init__(self):
        self.db = SessionLocal()

    def allocate(self, order):

        available = []

        inventories = (
            self.db.query(Inventory)
            .join(Product)
            .filter(
                Product.sku == order.sku,
                Inventory.quantity >= order.quantity,
            )
            .all()
        )

        for inventory in inventories:

            warehouse = inventory.warehouse

            distance = calculate_distance(
                warehouse.latitude,
                warehouse.longitude,
                order.latitude,
                order.longitude,
            )

            cost = distance * 5000
            time = distance / 60

            available.append(
                {
                    "warehouse": warehouse,
                    "distance": distance,
                    "cost": cost,
                    "time": time,
                }
            )

        available.sort(key=lambda x: x["distance"])

        return available