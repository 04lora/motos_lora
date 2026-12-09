from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database.conexion import Base


class MensajeContacto(Base):
    __tablename__ = "mensajes_contacto"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(120), nullable=False)
    correo = Column(String(150), nullable=False)
    moto = Column(String(120), nullable=True)
    mensaje = Column(Text, nullable=False)
    fecha_envio = Column(DateTime(timezone=True), server_default=func.now())