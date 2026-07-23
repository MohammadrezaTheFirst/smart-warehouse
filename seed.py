from app.database import (
    SessionLocal,
    Product,
    Warehouse,
    Inventory,
)

db = SessionLocal()

# ---------- Products ----------
ps5 = Product(
    sku="PS5",
    name="PlayStation 5",
)

iphone = Product(
    sku="IP15",
    name="iPhone 15",
)

db.add_all([ps5, iphone])
db.commit()

# ---------- Warehouses ----------
tehran = Warehouse(
    name="Tehran",
    latitude=35.6892,
    longitude=51.3890,
    traffic_factor=1.8,
)

karaj = Warehouse(
    name="Karaj",
    latitude=35.8400,
    longitude=50.9391,
    traffic_factor=1.1,
)

qom = Warehouse(
    name="Qom",
    latitude=34.6416,
    longitude=50.8746,
    traffic_factor=1.3,
)

db.add_all([tehran, karaj, qom])
db.commit()

# ---------- Inventory ----------
inventory = [
    Inventory(
        product_id=ps5.id,
        warehouse_id=tehran.id,
        quantity=5,
    ),
    Inventory(
        product_id=ps5.id,
        warehouse_id=karaj.id,
        quantity=0,
    ),
    Inventory(
        product_id=ps5.id,
        warehouse_id=qom.id,
        quantity=10,
    ),
    Inventory(
        product_id=iphone.id,
        warehouse_id=tehran.id,
        quantity=8,
    ),
    Inventory(
        product_id=iphone.id,
        warehouse_id=qom.id,
        quantity=3,
    ),
]

db.add_all(inventory)
db.commit()

db.close()

print("Database seeded successfully!")