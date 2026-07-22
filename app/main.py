from fastapi import FastAPI
from app.routes import router

app = FastAPI(
    title="Smart Warehouse Routing"
)

app.include_router(router)