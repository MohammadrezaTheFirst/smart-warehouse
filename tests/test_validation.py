import pytest
from pydantic import ValidationError

from app.schemas import OrderRequest


def valid_request(**overrides):
    payload = {
        "items": [{"sku": "PS5", "quantity": 1}],
        "latitude": 35.0,
        "longitude": 51.0,
        "priority": "fastest",
    }
    payload.update(overrides)
    return payload


@pytest.mark.parametrize("latitude", [-90, 90])
def test_accepts_latitude_boundaries(latitude):
    assert OrderRequest(**valid_request(latitude=latitude)).latitude == latitude


@pytest.mark.parametrize("latitude", [-90.01, 90.01])
def test_rejects_latitude_out_of_range(latitude):
    with pytest.raises(ValidationError):
        OrderRequest(**valid_request(latitude=latitude))


@pytest.mark.parametrize("longitude", [-180, 180])
def test_accepts_longitude_boundaries(longitude):
    assert OrderRequest(**valid_request(longitude=longitude)).longitude == longitude


@pytest.mark.parametrize("longitude", [-180.01, 180.01])
def test_rejects_longitude_out_of_range(longitude):
    with pytest.raises(ValidationError):
        OrderRequest(**valid_request(longitude=longitude))


def test_duplicate_skus_are_merged():
    request = OrderRequest(**valid_request(items=[
        {"sku": "PS5", "quantity": 2}, {"sku": "PS5", "quantity": 3}
    ]))
    assert [(item.sku, item.quantity) for item in request.items] == [("PS5", 5)]


def test_rejects_zero_quantity():
    with pytest.raises(ValidationError):
        OrderRequest(**valid_request(items=[{"sku": "PS5", "quantity": 0}]))
