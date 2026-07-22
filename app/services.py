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

AVERAGE_SPEED = 60      # km/h
COST_PER_KM = 5000      # Rial/km (or your chosen unit)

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

            AVERAGE_SPEED = 60  # km/h

            distance = calculate_distance(
                warehouse.latitude,
                warehouse.longitude,
                order.latitude,
                order.longitude,
            )

            cost = distance * COST_PER_KM
            traffic = TRAFFIC_COEFFICIENT[warehouse.id]
            time = (distance / 60) * traffic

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
            available.sort(key=lambda x: x.time)
        else:
            available.sort(key=lambda x: x.cost)

        return available