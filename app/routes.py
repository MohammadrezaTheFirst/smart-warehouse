from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from sqlalchemy import update
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import joinedload

from app.database import Inventory, Order, OrderItem, Product, SessionLocal, Warehouse
from app.dependencies import get_allocation_service
from app.schemas import OrderRequest

router = APIRouter()


def _option_payload(result) -> dict:
    return {
        "WarehouseID": result.warehouse.id,
        "name": result.warehouse.name,
        "latitude": result.warehouse.latitude,
        "longitude": result.warehouse.longitude,
        "traffic_factor": result.warehouse.traffic_factor,
        "distance": round(result.distance, 2),
        "TotalCost": round(result.cost, 2),
        "EstimatedDeliveryTime": round(result.time, 2),
        "RouteOptimizationScore": round(result.score, 2),
    }


@router.get("/products")
def list_products():
    with SessionLocal() as session:
        products = session.query(Product).order_by(Product.name).all()
        return [
            {"id": product.id, "sku": product.sku, "name": product.name}
            for product in products
        ]


@router.get("/warehouses")
def list_warehouses():
    with SessionLocal() as session:
        warehouses = (
            session.query(Warehouse)
            .options(joinedload(Warehouse.inventory).joinedload(Inventory.product))
            .order_by(Warehouse.name)
            .all()
        )
        return [
            {
                "id": warehouse.id,
                "name": warehouse.name,
                "latitude": warehouse.latitude,
                "longitude": warehouse.longitude,
                "traffic_factor": warehouse.traffic_factor,
                "sku_count": len(warehouse.inventory),
                "total_units": sum(item.quantity for item in warehouse.inventory),
                "inventory": [
                    {
                        "sku": item.product.sku,
                        "name": item.product.name,
                        "quantity": item.quantity,
                    }
                    for item in sorted(
                        warehouse.inventory,
                        key=lambda row: row.product.name,
                    )
                ],
            }
            for warehouse in warehouses
        ]


@router.get("/orders")
def list_orders():
    with SessionLocal() as session:
        orders = (
            session.query(Order)
            .options(joinedload(Order.items).joinedload(OrderItem.product))
            .order_by(Order.id.desc())
            .all()
        )
        return [
            {
                "id": order.id,
                "destination_latitude": order.destination_latitude,
                "destination_longitude": order.destination_longitude,
                "status": order.status.value if hasattr(order.status, "value") else order.status,
                "items": [
                    {
                        "sku": item.product.sku,
                        "name": item.product.name,
                        "quantity": item.quantity,
                    }
                    for item in order.items
                ],
            }
            for order in orders
        ]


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

                # Conditional SQL update prevents two requests from reserving the same units.
                updated = session.execute(
                    update(Inventory)
                    .where(
                        Inventory.product_id == product.id,
                        Inventory.warehouse_id == best.warehouse.id,
                        Inventory.quantity >= item.quantity,
                    )
                    .values(quantity=Inventory.quantity - item.quantity)
                )
                if updated.rowcount != 1:
                    session.rollback()
                    return JSONResponse(
                        content={
                            "error": "Conflict",
                            "message": f"Stock for {item.sku} changed while placing the order. Please try again.",
                        },
                        status_code=status.HTTP_409_CONFLICT,
                    )

            session.commit()
            order_id = order.id

    except ValueError as e:
        return JSONResponse(
            content={
                "error": "Unprocessable Content",
                "message": str(e),
            },
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )
    except OperationalError:
        return JSONResponse(
            content={
                "error": "Service Unavailable",
                "message": "The database is busy. Please retry the order.",
            },
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    return JSONResponse(
        content={
            "order_id": order_id,
            "best_option": _option_payload(best),
            "alternative_options": [_option_payload(item) for item in alternatives],
            "items": [
                {"sku": item.sku, "quantity": item.quantity}
                for item in request.items
            ],
            "priority": request.priority.value,
            "destination": {
                "latitude": request.latitude,
                "longitude": request.longitude,
            },
        },
        status_code=status.HTTP_200_OK,
    )
