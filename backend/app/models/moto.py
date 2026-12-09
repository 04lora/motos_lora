from sqlalchemy import Boolean, Column, Float, Integer, String, Text
from app.database.conexion import Base


class Moto(Base):
    __tablename__ = "motos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False)
    categoria = Column(String(60), default="General", nullable=False)
    descripcion = Column(Text, default="", nullable=False)
    precio = Column(Float, nullable=False)
    stock = Column(Integer, default=10, nullable=False)
    activo = Column(Boolean, default=True, nullable=False)
    imagen = Column(String(255), default="", nullable=False)