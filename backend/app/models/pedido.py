from datetime import datetime
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from app.database.conexion import Base


class Pedido(Base):
    __tablename__ = "pedidos"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    nombre_cliente = Column(String(150), default="", nullable=False)
    correo_cliente = Column(String(150), default="", nullable=False)
    telefono_cliente = Column(String(30), default="", nullable=False)
    direccion_entrega = Column(Text, default="", nullable=False)
    ciudad = Column(String(80), default="Medellín", nullable=False)
    departamento = Column(String(80), default="Antioquia", nullable=False)
    subtotal = Column(Float, default=0.0, nullable=False)
    costo_envio = Column(Float, default=0.0, nullable=False)
    total = Column(Float, nullable=False)
    estado = Column(String(30), default="Pendiente", nullable=False)
    estado_pago = Column(String(30), default="Pendiente", nullable=False)
    fecha = Column(DateTime, default=datetime.utcnow, nullable=False)


class DetallePedido(Base):
    __tablename__ = "detalle_pedidos"

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id"), nullable=False)
    moto_id = Column(Integer, ForeignKey("motos.id"), nullable=False)
    cantidad = Column(Integer, default=1, nullable=False)
    precio = Column(Float, nullable=False)


class TransaccionPago(Base):
    __tablename__ = "transacciones_pago"

    id = Column(Integer, primary_key=True, index=True)
    pedido_id = Column(Integer, ForeignKey("pedidos.id"), nullable=False)
    referencia = Column(String(100), unique=True, index=True, nullable=False)
    pasarela = Column(String(40), default="Wompi", nullable=False)
    monto = Column(Float, nullable=False)
    moneda = Column(String(10), default="COP", nullable=False)
    estado = Column(String(30), default="Pendiente", nullable=False)
    fecha_creacion = Column(DateTime, default=datetime.utcnow, nullable=False)
    fecha_actualizacion = Column(DateTime, default=datetime.utcnow, nullable=False)