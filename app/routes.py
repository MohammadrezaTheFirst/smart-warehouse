from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from app.dependensies import get_allocation_service
from app.schemas import OrderRequest
from app.models import AllocationResult
from app.database import SessionLocal, Order, Product, Inventory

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
            status_code=status.HTTP_404_NOT_FOUND
        )

    best = warehouses[0]
    alternatives = warehouses[1:]

    try:
        with SessionLocal() as session:
            product = session.query(Product).filter(
                Product.sku==request.sku
            ).one()

            session.add(
                Order(
                    product_id=product.id,
                    quantity=request.quantity,
                    destination_latitude=request.latitude,
                    destination_longitude=request.longitude,
                )
            )

            inventory = session.query(Inventory).filter(
                Inventory.product_id == product.id,
                Inventory.warehouse_id == best.warehouse.id,
            ).one()

            inventory.quantity -= request.quantity
            session.commit()
    
    except ValueError as e:
        return JSONResponse(
            content={
                "error": "Unprocessable Content",
                "message": str(e),
            },
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT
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

            ]

        },
        status_code=status.HTTP_200_OK
    )
