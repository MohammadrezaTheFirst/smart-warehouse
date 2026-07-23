from enum import Enum
from pydantic import BaseModel


class Priority(str, Enum):
    FASTEST = "fastest"
    CHEAPEST = "cheapest"


class OrderRequest(BaseModel):
    sku: str
    quantity: int
    latitude: float
    longitude: float
    priority: Priority

