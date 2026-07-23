from app.database import SessionLocal, Inventory, Product
from app.utils import calculate_distance
from app.models import AllocationResult
from app.schemas import Priority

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
            traffic = warehouse.traffic_factor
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