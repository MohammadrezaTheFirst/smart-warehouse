"""Insert demo data without deleting existing data; pass --reset to recreate it."""
import argparse
import random

from app.database import (
    Base,
    Inventory,
    Product,
    SessionLocal,
    Warehouse,
    engine,
)

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--reset", action="store_true", help="delete all tables before seeding")
args = parser.parse_args()

random.seed(42)

if args.reset:
    Base.metadata.drop_all(engine)
Base.metadata.create_all(engine)

db = SessionLocal()

products = [
    ("PS5", "PlayStation 5"),
    ("IP15", "iPhone 15"),
    ("S24", "Samsung Galaxy S24"),
    ("XBX", "Xbox Series X"),
    ("NSW", "Nintendo Switch"),
    ("LTP1", "Gaming Laptop"),
    ("MON1", "27-inch Monitor"),
    ("KB01", "Mechanical Keyboard"),
    ("MS01", "Gaming Mouse"),
    ("HD01", "1TB SSD"),
    ("TV55", "55-inch TV"),
    ("CAM1", "Security Camera"),
    ("VAC1", "Robot Vacuum"),
    ("REF1", "Refrigerator"),
    ("WM01", "Washing Machine"),
    ("MW01", "Microwave Oven"),
    ("AC01", "Air Conditioner"),
    ("TB01", "Tablet"),
    ("SP01", "Bluetooth Speaker"),
    ("HP01", "Wireless Headphones"),
]

product_objects = []

for sku, name in products:
    product = db.query(Product).filter_by(sku=sku).one_or_none()
    if product is None:
        product = Product(sku=sku, name=name)
        db.add(product)
    else:
        product.name = name
    product_objects.append(product)

db.commit()

# 33 warehouses across Iran
warehouse_data = [
    ("Tehran", 35.6892, 51.3890),
    ("Karaj", 35.8400, 50.9391),
    ("Qom", 34.6416, 50.8746),
    ("Mashhad", 36.2605, 59.6168),
    ("Isfahan", 32.6546, 51.6680),
    ("Shiraz", 29.5918, 52.5837),
    ("Tabriz", 38.0962, 46.2738),
    ("Ahvaz", 31.3183, 48.6706),
    ("Rasht", 37.2808, 49.5832),
    ("Sari", 36.5656, 53.0588),
    ("Kerman", 30.2839, 57.0834),
    ("Yazd", 31.8974, 54.3569),
    ("Bandar Abbas", 27.1832, 56.2666),
    ("Arak", 34.0917, 49.6892),
    ("Hamadan", 34.7983, 48.5146),
    ("Qazvin", 36.2797, 50.0049),
    ("Zanjan", 36.6736, 48.4787),
    ("Urmia", 37.5527, 45.0761),
    ("Sanandaj", 35.3219, 46.9862),
    ("Kermanshah", 34.3142, 47.0650),
    ("Bushehr", 28.9234, 50.8203),
    ("Gorgan", 36.8456, 54.4393),
    ("Birjand", 32.8649, 59.2262),
    ("Zahedan", 29.4963, 60.8629),
    ("Bojnurd", 37.4747, 57.3290),
    ("Khorramabad", 33.4878, 48.3558),
    ("Ilam", 33.6374, 46.4227),
    ("Semnan", 35.5729, 53.3971),
    ("Kashan", 33.9850, 51.4099),
    ("Qeshm", 26.9581, 56.2719),
    ("Kish", 26.5320, 53.9802),
    ("Abadan", 30.3473, 48.2934),
    ("Saveh", 35.0213, 50.3566),
]

warehouse_objects = []

for name, lat, lon in warehouse_data:
    warehouse = db.query(Warehouse).filter_by(name=name).one_or_none()
    if warehouse is None:
        warehouse = Warehouse(
            name=name,
            latitude=lat,
            longitude=lon,
            traffic_factor=round(random.uniform(0.8, 2.0), 2),
        )
        db.add(warehouse)
    else:
        warehouse.latitude = lat
        warehouse.longitude = lon
    warehouse_objects.append(warehouse)

db.commit()

# Ensure a few hubs stock popular SKUs so multi-item carts often succeed
hub_skus = {"PS5", "IP15", "S24", "NSW", "HP01"}
hub_names = {"Tehran", "Karaj", "Qom", "Isfahan", "Mashhad"}

for warehouse in warehouse_objects:
    if warehouse.name in hub_names:
        selected_products = product_objects
    else:
        selected_products = random.sample(
            product_objects,
            random.randint(8, 15),
        )
        # Always include hub SKUs on hubs only; elsewhere keep random mix
        extra = [p for p in product_objects if p.sku in hub_skus]
        for product in extra:
            if product not in selected_products and random.random() < 0.35:
                selected_products.append(product)

    for product in selected_products:
        quantity = random.randint(10, 60) if product.sku in hub_skus else random.randint(5, 50)
        inventory = db.query(Inventory).filter_by(
            warehouse_id=warehouse.id, product_id=product.id
        ).one_or_none()
        if inventory is None:
            db.add(Inventory(warehouse_id=warehouse.id, product_id=product.id, quantity=quantity))

db.commit()
db.close()

print(f"Database seeded successfully with {len(warehouse_objects)} warehouses!")
