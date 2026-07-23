from enum import Enum

from sqlalchemy import (
    create_engine,
    Enum as SQLEnum,
    Float,
    ForeignKey,
    Integer,
    String,
)
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    mapped_column,
    relationship,
    sessionmaker,
    validates,
)

engine = create_engine("sqlite:///sqlite.db", echo=False)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


class OrderStatus(str, Enum):
    PENDING = "Pending"
    COMPLETED = "Completed"


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)
    sku: Mapped[str] = mapped_column(String(50), unique=True)
    name: Mapped[str] = mapped_column(String(100))

    inventory: Mapped[list["Inventory"]] = relationship(back_populates="product")


class Warehouse(Base):
    __tablename__ = "warehouses"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))

    latitude: Mapped[float] = mapped_column(Float)
    longitude: Mapped[float] = mapped_column(Float)
    traffic_factor: Mapped[float] = mapped_column(Float, default=1.0)

    inventory: Mapped[list["Inventory"]] = relationship(back_populates="warehouse")


class Inventory(Base):
    __tablename__ = "inventory"

    id: Mapped[int] = mapped_column(primary_key=True)

    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))
    warehouse_id: Mapped[int] = mapped_column(ForeignKey("warehouses.id"))

    quantity: Mapped[int] = mapped_column(Integer, default=0)

    product: Mapped["Product"] = relationship(back_populates="inventory")
    warehouse: Mapped["Warehouse"] = relationship(back_populates="inventory")


# -------------------------
# Order
# -------------------------

class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True)

    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"))

    quantity: Mapped[int] = mapped_column(Integer)

    destination_latitude: Mapped[float] = mapped_column(Float)
    destination_longitude: Mapped[float] = mapped_column(Float)

    status: Mapped[OrderStatus] = mapped_column(SQLEnum(OrderStatus), default=OrderStatus.PENDING)

    product: Mapped["Product"] = relationship()

    @validates("quantity")
    def validate_address(self, key, address):
        if address < 1:
            raise ValueError("Quantity can not be lower that one.")
        return address

    @validates("destination_latitude")
    def validate_address(self, key, address):
        if address < -90 or address > 90:
            raise ValueError("Latitude range is invalid (valid range: -90 to 90).")
        return address

    @validates("destination_longitude")
    def validate_address(self, key, address):
        if address < -180 or address > 180:
            raise ValueError("Longitude range is invalid (valid range: -180 to 180).")
        return address

Base.metadata.create_all(engine)
