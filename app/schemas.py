from enum import Enum

from pydantic import BaseModel, Field, field_validator


class Priority(str, Enum):
    FASTEST = "fastest"
    CHEAPEST = "cheapest"


class OrderItemRequest(BaseModel):
    sku: str = Field(min_length=1, max_length=50)
    quantity: int = Field(ge=1)


class OrderRequest(BaseModel):
    items: list[OrderItemRequest] = Field(min_length=1)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    priority: Priority

    @field_validator("items")
    @classmethod
    def merge_duplicate_skus(cls, items: list[OrderItemRequest]) -> list[OrderItemRequest]:
        merged: dict[str, int] = {}
        for item in items:
            sku = item.sku.strip()
            if not sku:
                raise ValueError("SKU cannot be blank.")
            merged[sku] = merged.get(sku, 0) + item.quantity
        return [
            OrderItemRequest(sku=sku, quantity=quantity)
            for sku, quantity in merged.items()
        ]
