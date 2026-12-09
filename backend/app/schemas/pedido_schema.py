from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class ItemCarritoRequest(BaseModel):
    moto_id: int
    cantidad: int = Field(default=1, ge=1)


class PedidoEmpleadoResponse(BaseModel):
    pedido_id: int
    cliente_nombre: str
    cliente_email: str
    moto_nombre: str
    imagen: str
    ciudad: Optional[str] = "Medellín"
    departamento: Optional[str] = "Antioquia"
    direccion_entrega: Optional[str] = ""
    total: float
    estado: str
    estado_pago: Optional[str] = "Pendiente"
    fecha: datetime


class PedidoClienteResponse(BaseModel):
    pedido_id: int
    moto_nombre: str
    imagen: str
    ciudad: Optional[str] = "Medellín"
    departamento: Optional[str] = "Antioquia"
    total: float
    estado: str
    estado_pago: Optional[str] = "Pendiente"
    fecha: datetime


class CrearPedidoRequest(BaseModel):
    usuario_id: int
    moto_id: Optional[int] = None
    cantidad: int = Field(default=1, ge=1)
    items: Optional[list[ItemCarritoRequest]] = None
    nombre_cliente: Optional[str] = ""
    correo_cliente: Optional[str] = ""
    telefono_cliente: Optional[str] = ""
    direccion_entrega: Optional[str] = ""
    ciudad: str = "Medellín"
    departamento: str = "Antioquia"
    costo_envio: float = Field(default=0.0, ge=0)


class ActualizarEstadoPedido(BaseModel):
    estado: str


class IniciarPagoRequest(BaseModel):
    pedido_id: int
    metodo_simulado: Optional[str] = "Aprobada"  # Pendiente | Aprobada | Rechazada | Cancelada


class WebhookPagoRequest(BaseModel):
    referencia: str
    estado: str  # Pendiente | Aprobada | Rechazada | Cancelada


class ChatbotConsultaRequest(BaseModel):
    mensaje: str
    usuario_id: Optional[int] = None