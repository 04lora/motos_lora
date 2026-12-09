from datetime import datetime
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.conexion import get_db
from app.models.pedido import Pedido, TransaccionPago
from app.schemas.pedido_schema import IniciarPagoRequest, WebhookPagoRequest

router = APIRouter(prefix="/pagos", tags=["Pagos"])

ESTADOS_PAGO = {"Pendiente", "Aprobada", "Rechazada", "Cancelada"}


def _normalizar_estado_pago(estado: str | None) -> str:
    limpio = (estado or "Pendiente").strip().capitalize()
    return limpio if limpio in ESTADOS_PAGO else "Pendiente"


@router.post("/iniciar")
def iniciar_pago(datos: IniciarPagoRequest, db: Session = Depends(get_db)):
    pedido = db.query(Pedido).filter(Pedido.id == datos.pedido_id).first()
    if not pedido:
        raise HTTPException(status_code=404, detail="Pedido no encontrado.")

    estado_transaccion = _normalizar_estado_pago(datos.metodo_simulado)
    referencia = f"ML-SANDBOX-{pedido.id}-{uuid.uuid4().hex[:8].upper()}"

    transaccion = TransaccionPago(
        pedido_id=pedido.id,
        referencia=referencia,
        pasarela="Wompi (Sandbox)",
        monto=float(pedido.total),
        moneda="COP",
        estado=estado_transaccion,
    )
    pedido.estado_pago = estado_transaccion
    if estado_transaccion == "Aprobada":
        pedido.estado = "Aprobado"
    elif estado_transaccion == "Cancelada":
        pedido.estado = "Cancelado"

    db.add(transaccion)
    db.commit()
    db.refresh(transaccion)

    return {
        "transaccion_id": transaccion.id,
        "pedido_id": pedido.id,
        "referencia": transaccion.referencia,
        "pasarela": transaccion.pasarela,
        "monto": transaccion.monto,
        "moneda": transaccion.moneda,
        "estado_transaccion": transaccion.estado,
        "estado_pedido": pedido.estado,
    }


@router.get("/{referencia}")
def consultar_transaccion(referencia: str, db: Session = Depends(get_db)):
    tx = (
        db.query(TransaccionPago)
        .filter(TransaccionPago.referencia == referencia)
        .first()
    )
    if not tx:
        raise HTTPException(status_code=404, detail="Transacción no encontrada.")
    return {
        "transaccion_id": tx.id,
        "pedido_id": tx.pedido_id,
        "referencia": tx.referencia,
        "pasarela": tx.pasarela,
        "monto": tx.monto,
        "moneda": tx.moneda,
        "estado": tx.estado,
        "fecha_creacion": tx.fecha_creacion,
        "fecha_actualizacion": tx.fecha_actualizacion,
    }


@router.post("/webhook")
def webhook_pago(datos: WebhookPagoRequest, db: Session = Depends(get_db)):
    tx = (
        db.query(TransaccionPago)
        .filter(TransaccionPago.referencia == datos.referencia)
        .first()
    )
    if not tx:
        raise HTTPException(status_code=404, detail="Referencia de pago no encontrada.")

    nuevo_estado = _normalizar_estado_pago(datos.estado)
    tx.estado = nuevo_estado
    tx.fecha_actualizacion = datetime.utcnow()

    pedido = db.query(Pedido).filter(Pedido.id == tx.pedido_id).first()
    if pedido:
        pedido.estado_pago = nuevo_estado
        if nuevo_estado == "Aprobada":
            pedido.estado = "Aprobado"
        elif nuevo_estado == "Cancelada":
            pedido.estado = "Cancelado"

    db.commit()
    return {
        "mensaje": "Estado de transacción actualizado.",
        "referencia": tx.referencia,
        "estado": tx.estado,
    }