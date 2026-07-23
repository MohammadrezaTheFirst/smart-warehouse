from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import joinedload

from app.database import Inventory, Order, OrderItem, Product, SessionLocal
from app.dependensies import get_allocation_service
from app.schemas import OrderRequest

router = APIRouter()


@router.get("/")
def home():
    return {"status": "Running"}


@router.post("/allocate")
def allocate(request: OrderRequest):
    service = get_allocation_service()
    warehouses = service.allocate(request)

    if not warehouses:
        return JSONResponse(
            content={
                "error": "Not Found",
                "message": "No warehouse can fulfill this order.",
            },
            status_code=status.HTTP_404_NOT_FOUND,
        )

    best = warehouses[0]
    alternatives = warehouses[1:]

    try:
        with SessionLocal() as session:
            products = (
                session.query(Product)
                .filter(Product.sku.in_([item.sku for item in request.items]))
                .all()
            )
            product_by_sku = {product.sku: product for product in products}

            if len(product_by_sku) != len(request.items):
                return JSONResponse(
                    content={
                        "error": "Not Found",
                        "message": "One or more products were not found.",
                    },
                    status_code=status.HTTP_404_NOT_FOUND,
                )

            order = Order(
                destination_latitude=request.latitude,
                destination_longitude=request.longitude,
            )
            session.add(order)
            session.flush()

            for item in request.items:
                product = product_by_sku[item.sku]
                session.add(
                    OrderItem(
                        order_id=order.id,
                        product_id=product.id,
                        quantity=item.quantity,
                    )
                )

                inventory = (
                    session.query(Inventory)
                    .options(joinedload(Inventory.product))
                    .filter(
                        Inventory.product_id == product.id,
                        Inventory.warehouse_id == best.warehouse.id,
                    )
                    .one_or_none()
                )

                if inventory is None or inventory.quantity < item.quantity:
                    session.rollback()
                    return JSONResponse(
                        content={
                            "error": "Conflict",
                            "message": (
                                f"Insufficient stock for {item.sku} "
                                f"at warehouse {best.warehouse.name}."
                            ),
                        },
                        status_code=status.HTTP_409_CONFLICT,
                    )

                inventory.quantity -= item.quantity

            session.commit()

    except ValueError as e:
        return JSONResponse(
            content={
                "error": "Unprocessable Content",
                "message": str(e),
            },
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )

    return JSONResponse(
        content={
            "best_option": {
                "WarehouseID": best.warehouse.id,
                "name": best.warehouse.name,
                "distance": round(best.distance, 2),
                "TotalCost": round(best.cost, 2),
                "EstimatedDeliveryTime  ": round(best.time, 2),
                "RouteOptimizationScore": round(best.score, 2),
            },
            "alternative_options": [
                {
                    "WarehouseID": item.warehouse.id,
                    "name": item.warehouse.name,
                    "distance": round(item.distance, 2),
                    "TotalCost": round(item.cost, 2),
                    "EstimatedDeliveryTime": round(item.time, 2),
                    "RouteOptimizationScore": round(item.score, 2),
                }
                for item in alternatives
            ],
            "items": [
                {"sku": item.sku, "quantity": item.quantity}
                for item in request.items
            ],
        },
        status_code=status.HTTP_200_OK,
    )
