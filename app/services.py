from app.models import Warehouse, Inventory, Order
from app.utils import calculate_distance

class AllocationService:

    def __init__(self):
        self.warehouses = [
            Warehouse(1, "Tehran", 35.7, 51.4),
            Warehouse(2, "Karaj", 35.8, 50.9),
            Warehouse(3, "Qom", 34.6, 50.8),
        ]

        self.inventories = [
            Inventory(1, "PS5", 5),
            Inventory(2, "PS5", 0),
            Inventory(3, "PS5", 10),
        ]

    def allocate(self, order: Order):

        available = []

        for inventory in self.inventories:

    # SKU درست نیست؟
            if inventory.sku != order.sku:
                continue

    # موجودی کافی نیست؟
            if inventory.quantity < order.quantity:
                continue

    # دنبال Warehouse مربوط به این Inventory بگرد
            for warehouse in self.warehouses:

        # این Warehouse نیست؟
                if warehouse.id != inventory.warehouse_id:
                    continue

        # حالا که پیداش کردیم فاصله رو حساب کن
                distance = calculate_distance(
                    warehouse.latitude,
                    warehouse.longitude,
                    order.latitude,
                    order.longitude,
        )

        # نتیجه رو ذخیره کن
                available.append({
                    "warehouse": warehouse,
                    "distance": distance,
        })

        # دیگه لازم نیست Warehouseهای دیگه رو بررسی کنیم
                break

        return available
