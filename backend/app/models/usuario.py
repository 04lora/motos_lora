from sqlalchemy import Boolean, Column, Integer, String
from app.database.conexion import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(150), nullable=False)
    nombres = Column(String(100), nullable=True)
    apellidos = Column(String(100), nullable=True)
    tipo_documento = Column(String(20), nullable=True)
    numero_documento = Column(String(30), nullable=True)
    telefono = Column(String(20), nullable=True)
    ciudad = Column(String(80), nullable=True)
    acepta_terminos = Column(Boolean, default=False, nullable=False)
    acepta_datos = Column(Boolean, default=False, nullable=False)
    correo = Column(String(120), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    rol = Column(String(30), default="Cliente", nullable=False)
    activo = Column(Boolean, default=True, nullable=False)