from sqlalchemy.orm import Session
from app.models.moto import Moto
from app.models.pedido import DetallePedido, Pedido
from app.models.usuario import Usuario


class PedidoRepository:
    def __init__(self, db: Session):
        self.db = db

    def listar_para_empleado(self) -> list[dict]:
        filas = (
            self.db.query(
                Pedido.id.label("pedido_id"),
                Usuario.nombre.label("cliente_nombre"),
                Usuario.correo.label("cliente_email"),
                Moto.nombre.label("moto_nombre"),
                Moto.imagen.label("imagen"),
                Pedido.ciudad.label("ciudad"),
                Pedido.departamento.label("departamento"),
                Pedido.direccion_entrega.label("direccion_entrega"),
                Pedido.total.label("total"),
                Pedido.estado.label("estado"),
                Pedido.estado_pago.label("estado_pago"),
                Pedido.fecha.label("fecha"),
            )
            .join(Usuario, Pedido.usuario_id == Usuario.id)
            .join(DetallePedido, Pedido.id == DetallePedido.pedido_id)
            .join(Moto, DetallePedido.moto_id == Moto.id)
            .order_by(Pedido.fecha.desc())
            .all()
        )
        return [dict(fila._mapping) for fila in filas]

    def listar_por_usuario(self, usuario_id: int) -> list[dict]:
        filas = (
            self.db.query(
                Pedido.id.label("pedido_id"),
                Moto.nombre.label("moto_nombre"),
                Moto.imagen.label("imagen"),
                Pedido.ciudad.label("ciudad"),
                Pedido.departamento.label("departamento"),
                Pedido.total.label("total"),
                Pedido.estado.label("estado"),
                Pedido.estado_pago.label("estado_pago"),
                Pedido.fecha.label("fecha"),
            )
            .join(DetallePedido, Pedido.id == DetallePedido.pedido_id)
            .join(Moto, DetallePedido.moto_id == Moto.id)
            .filter(Pedido.usuario_id == usuario_id)
            .order_by(Pedido.fecha.desc())
            .all()
        )
        return [dict(fila._mapping) for fila in filas]

    def crear_pedido(
        self,
        usuario_id: int,
        moto_id: int | None = None,
        cantidad: int = 1,
        items: list[dict] | None = None,
        nombre_cliente: str = "",
        correo_cliente: str = "",
        telefono_cliente: str = "",
        direccion_entrega: str = "",
        ciudad: str = "Medellín",
        departamento: str = "Antioquia",
        costo_envio: float = 0.0,
    ) -> dict | None:
        usuario = self.db.query(Usuario).filter(Usuario.id == usuario_id).first()
        if not usuario:
            return None

        lista_items = items if items else ([{"moto_id": moto_id, "cantidad": cantidad}] if moto_id else [])
        if not lista_items:
            return None

        items_resueltos = []
        subtotal = 0.0

        for item in lista_items:
            m_id = item["moto_id"] if isinstance(item, dict) else item.moto_id
            cant = item["cantidad"] if isinstance(item, dict) else item.cantidad
            moto = self.db.query(Moto).filter(Moto.id == m_id).first()
            if not moto:
                return None
            if hasattr(moto, "stock") and moto.stock < cant:
                raise ValueError(f"Stock insuficiente para {moto.nombre} (disponibles: {moto.stock}).")
            precio_unitario = float(moto.precio)
            subtotal += precio_unitario * cant
            items_resueltos.append((moto, cant, precio_unitario))

        envio_limpio = float(costo_envio or 0.0)
        total = subtotal + envio_limpio

        try:
            nuevo_pedido = Pedido(
                usuario_id=usuario_id,
                nombre_cliente=(nombre_cliente or usuario.nombre).strip(),
                correo_cliente=(correo_cliente or usuario.correo).strip(),
                telefono_cliente=(telefono_cliente or "").strip(),
                direccion_entrega=(direccion_entrega or "").strip(),
                ciudad=(ciudad or "Medellín").strip(),
                departamento=(departamento or "Antioquia").strip(),
                subtotal=subtotal,
                costo_envio=envio_limpio,
                total=total,
                estado="Pendiente",
                estado_pago="Pendiente",
            )
            self.db.add(nuevo_pedido)
            self.db.flush()

            for moto, cant, precio_unitario in items_resueltos:
                detalle = DetallePedido(
                    pedido_id=nuevo_pedido.id,
                    moto_id=moto.id,
                    cantidad=cant,
                    precio=precio_unitario,
                )
                self.db.add(detalle)
                if hasattr(moto, "stock"):
                    moto.stock = max(0, moto.stock - cant)

            self.db.commit()
            self.db.refresh(nuevo_pedido)
        except Exception:
            self.db.rollback()
            raise

        primera_moto = items_resueltos[0][0]
        resumen_nombre = (
            primera_moto.nombre
            if len(items_resueltos) == 1
            else f"{primera_moto.nombre} (+{len(items_resueltos) - 1} más)"
        )

        return {
            "pedido_id": nuevo_pedido.id,
            "moto_nombre": resumen_nombre,
            "imagen": primera_moto.imagen,
            "ciudad": nuevo_pedido.ciudad,
            "departamento": nuevo_pedido.departamento,
            "total": nuevo_pedido.total,
            "estado": nuevo_pedido.estado,
            "estado_pago": nuevo_pedido.estado_pago,
            "fecha": nuevo_pedido.fecha,
        }

    def actualizar_estado(self, pedido_id: int, nuevo_estado: str) -> Pedido | None:
        pedido = self.db.query(Pedido).filter(Pedido.id == pedido_id).first()
        if not pedido:
            return None
        pedido.estado = nuevo_estado
        self.db.commit()
        self.db.refresh(pedido)
        return pedido