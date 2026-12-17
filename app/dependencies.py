from app.services import AllocationService


def get_allocation_service() -> AllocationService:
    """Return a stateless allocation service for this request."""
    return AllocationService()
