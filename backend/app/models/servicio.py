from sqlalchemy import Boolean, Column, Float, Integer, String, Text
from app.database.conexion import Base


class Servicio(Base):
    __tablename__ = "servicios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False)
    descripcion = Column(Text, default="", nullable=False)
    caracteristicas = Column(Text, default="", nullable=False)
    condiciones = Column(Text, default="", nullable=False)
    precio = Column(Float, default=0.0, nullable=False)
    disponible = Column(Boolean, default=True, nullable=False)
    imagen = Column(String(255), default="", nullable=False)