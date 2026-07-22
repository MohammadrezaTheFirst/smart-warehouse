from app.database import SessionLocal

class AllocationService:

    def __init__(self):
        self.db = SessionLocal()