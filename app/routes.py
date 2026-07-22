from fastapi import APIRouter
from app.services import AllocationService
from app.schemas import OrderRequest

router = APIRouter()

service = AllocationService()


@router.get("/")
def home():
    return {"status": "Running"}


@router.post("/allocate")
def allocate(request: OrderRequest):

    warehouses = service.allocate(request)

    if not warehouses:
        return {
            "success": False,
            "message": "No warehouse can fulfill this order.",
        }

    return [
        {
            "id": item["warehouse"].id,
            "name": item["warehouse"].name,
            "distance": round(item["distance"], 2),
            "cost": round(item["cost"], 2),
            "time": round(item["time"], 2),
        }
        for item in warehouses
    ]