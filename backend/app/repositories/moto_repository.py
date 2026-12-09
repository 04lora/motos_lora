from sqlalchemy.orm import Session
from app.models.moto import Moto
from app.models.pedido import DetallePedido, Pedido


class MotoRepository:
    def __init__(self, db: Session):
        self.db = db

    def listar_todas(self) -> list[Moto]:
        return self.db.query(Moto).order_by(Moto.id.desc()).all()

    def obtener_por_id(self, moto_id: int) -> Moto | None:
        return self.db.query(Moto).filter(Moto.id == moto_id).first()

    def crear(
        self,
        nombre: str,
        precio: float,
        descripcion: str,
        imagen: str,
        categoria: str = "General",
        stock: int = 10,
        activo: bool = True,
    ) -> Moto:
        nueva = Moto(
            nombre=nombre.strip(),
            categoria=(categoria or "General").strip(),
            precio=precio,
            stock=stock,
            activo=activo,
            descripcion=descripcion.strip(),
            imagen=imagen.strip(),
        )
        self.db.add(nueva)
        self.db.commit()
        self.db.refresh(nueva)
        return nueva

    def actualizar(
        self,
        moto_id: int,
        nombre: str,
        precio: float,
        descripcion: str,
        imagen: str,
        categoria: str = "General",
        stock: int = 10,
        activo: bool = True,
    ) -> Moto | None:
        moto = self.obtener_por_id(moto_id)
        if not moto:
            return None
        moto.nombre = nombre.strip()
        moto.categoria = (categoria or "General").strip()
        moto.precio = precio
        moto.stock = stock
        moto.activo = activo
        moto.descripcion = descripcion.strip()
        moto.imagen = imagen.strip()
        self.db.commit()
        self.db.refresh(moto)
        return moto

    def esta_en_pedido_activo(self, moto_id: int) -> bool:
        activo = (
            self.db.query(DetallePedido)
            .join(Pedido, DetallePedido.pedido_id == Pedido.id)
            .filter(
                DetallePedido.moto_id == moto_id,
                Pedido.estado.in_(["Pendiente", "Aprobado"]),
            )
            .first()
        )
        return activo is not None

    def eliminar(self, moto_id: int) -> bool:
        moto = self.obtener_por_id(moto_id)
        if not moto:
            return False
        self.db.query(DetallePedido).filter(DetallePedido.moto_id == moto_id).delete()
        self.db.delete(moto)
        self.db.commit()
        return True