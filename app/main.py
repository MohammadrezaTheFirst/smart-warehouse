from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.routes import router
from app.dependensies import set_allocation_service
from app.services import AllocationService


@asynccontextmanager
async def lifespan(app: FastAPI):

    allocation_service = AllocationService()
    set_allocation_service(service=allocation_service)

    yield


app = FastAPI(
    title="Smart Warehouse Routing",
    lifespan=lifespan
)

app.include_router(router)