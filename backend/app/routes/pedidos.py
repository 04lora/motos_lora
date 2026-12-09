from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.conexion import get_db
from app.repositories.pedido_repository import PedidoRepository
from app.schemas.pedido_schema import (
    ActualizarEstadoPedido,
    CrearPedidoRequest,
    PedidoClienteResponse,
    PedidoEmpleadoResponse,
)

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])

ESTADOS_VALIDOS = {"Pendiente", "Aprobado", "Entregado", "Cancelado"}


@router.get("/empleado", response_model=list[PedidoEmpleadoResponse])
def listar_pedidos_empleado(db: Session = Depends(get_db)):
    return PedidoRepository(db).listar_para_empleado()


@router.get("/cliente/{usuario_id}", response_model=list[PedidoClienteResponse])
def listar_pedidos_cliente(usuario_id: int, db: Session = Depends(get_db)):
    return PedidoRepository(db).listar_por_usuario(usuario_id)


@router.post("/", response_model=PedidoClienteResponse, status_code=status.HTTP_201_CREATED)
def crear_pedido(datos: CrearPedidoRequest, db: Session = Depends(get_db)):
    try:
        creado = PedidoRepository(db).crear_pedido(
            usuario_id=datos.usuario_id,
            moto_id=datos.moto_id,
            cantidad=datos.cantidad,
            items=datos.items,
            nombre_cliente=datos.nombre_cliente or "",
            correo_cliente=datos.correo_cliente or "",
            telefono_cliente=datos.telefono_cliente or "",
            direccion_entrega=datos.direccion_entrega or "",
            ciudad=datos.ciudad,
            departamento=datos.departamento,
            costo_envio=datos.costo_envio,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    if not creado:
        raise HTTPException(
            status_code=404,
            detail="Usuario o motocicleta no encontrados.",
        )
    return creado


@router.patch("/{pedido_id}/estado")
def cambiar_estado_pedido(
    pedido_id: int, datos: ActualizarEstadoPedido, db: Session = Depends(get_db)
):
    estado_limpio = datos.estado.strip().capitalize()
    if estado_limpio not in ESTADOS_VALIDOS:
        raise HTTPException(status_code=400, detail="Estado de pedido no válido.")

    actualizado = PedidoRepository(db).actualizar_estado(pedido_id, estado_limpio)
    if not actualizado:
        raise HTTPException(status_code=404, detail="Pedido no encontrado.")
    return {"mensaje": "Estado actualizado", "id": actualizado.id, "estado": actualizado.estado}