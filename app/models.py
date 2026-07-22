class Product:
    def __init__(self, sku: str, name: str):
        self.sku = sku
        self.name = name


class Warehouse:
    def __init__(self, id: int, name: str, latitude: float, longitude: float):
        self.id = id
        self.name = name
        self.latitude = latitude
        self.longitude = longitude


class Inventory:
    def __init__(self, warehouse_id: int, sku: str, quantity: int):
        self.warehouse_id = warehouse_id
        self.sku = sku
        self.quantity = quantity


class Order:
    def __init__(self, sku: str, quantity: int, latitude: float, longitude: float):
        self.sku = sku
        self.quantity = quantity
        self.latitude = latitude
        self.longitude = longitude

class AllocationResult:
    def __init__(
        self,
        warehouse,
        distance,
        cost,
        time,
        score,
    ):
        self.warehouse = warehouse
        self.distance = distance
        self.cost = cost
        self.time = time
        self.score = score