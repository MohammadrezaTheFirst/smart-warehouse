from app.services import AllocationService

_allocation_service = None


def set_allocation_service(service: AllocationService) -> None:
    """
    Initialize the global AllocationService instance.

    Args:
        service: The AllocationService instance to set as the global singleton.

    Note:
        This function only sets the helpdesk if it hasn't been initialized yet.
    """
    global _allocation_service
    if _allocation_service is None:
        _allocation_service = service


def get_allocation_service() -> AllocationService:
    """
    Retrieve the global AllocationService instance.

    Returns:
        AllocationService: The initialized AllocationService instance.

    Raises:
        RuntimeError: If AllocationService has not been initialized.
    """
    if _allocation_service is None:
        raise RuntimeError(
            "AllocationService has not been initialized."
        )

    return _allocation_service
