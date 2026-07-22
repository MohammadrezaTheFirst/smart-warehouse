from app.database import SessionLocal, Inventory, Product
from app.utils import calculate_distance
from app.models import AllocationResult
from app.schemas import Priority

# 1.0 = no traffic
# 1.5 = medium traffic
# 2.0 = heavy traffic
TRAFFIC_COEFFICIENT = {
    1: 1.8,   # Tehran
    2: 1.1,   # Karaj
    3: 1.3,   # Qom
}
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
            traffic = TRAFFIC_COEFFICIENT[warehouse.id]
            time = (distance / 60) * traffic

            available.append(
                AllocationResult(
                    warehouse,
                    distance,
                    cost,
                    time,
                )
            )

        if order.priority == Priority.FASTEST:
            available.sort(key=lambda x: x.time)
        else:
            available.sort(key=lambda x: x.cost)

        return available