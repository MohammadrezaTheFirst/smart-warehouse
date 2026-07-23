from enum import Enum

from pydantic import BaseModel, Field, field_validator


class Priority(str, Enum):
    FASTEST = "fastest"
    CHEAPEST = "cheapest"


class OrderItemRequest(BaseModel):
    sku: str
    quantity: int = Field(ge=1)


class OrderRequest(BaseModel):
    items: list[OrderItemRequest] = Field(min_length=1)
    latitude: float
    longitude: float
    priority: Priority

    @field_validator("items")
    @classmethod
    def merge_duplicate_skus(cls, items: list[OrderItemRequest]) -> list[OrderItemRequest]:
        merged: dict[str, int] = {}
        for item in items:
            merged[item.sku] = merged.get(item.sku, 0) + item.quantity
        return [
            OrderItemRequest(sku=sku, quantity=quantity)
            for sku, quantity in merged.items()
        ]
