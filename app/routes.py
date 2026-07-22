from fastapi import APIRouter
from app.models import Order
from app.services import AllocationService
from app.schemas import OrderRequest

router = APIRouter()

service = AllocationService()


@router.get("/")
def home():
    return {"status": "Running"}


@router.post("/allocate")
def allocate(request: OrderRequest):
    print("Allocate endpoint called")

    order = Order(
        sku=request.sku,
        quantity=request.quantity,
        latitude=request.latitude,
        longitude=request.longitude,
)

    warehouses = service.allocate(order)

    return [
        {
            "id": warehouse.id,
            "name": warehouse.name
        }
        if warehouses != []:
            for warehouse in warehouses
        else {
        "success": False,
        "message": "No warehouse can fulfill this order."
}
]