from sqlalchemy.orm import Session
from app.models.usuario import Usuario


class UsuarioRepository:
    def __init__(self, db: Session):
        self.db = db

    def obtener_por_correo(self, correo: str) -> Usuario | None:
        return (
            self.db.query(Usuario)
            .filter(Usuario.correo == correo.lower().strip())
            .first()
        )

    def crear(
        self, nombre: str, correo: str, password_hash: str, rol: str = "cliente"
    ) -> Usuario:
        nuevo = Usuario(
            nombre=nombre.strip(),
            correo=correo.lower().strip(),
            password_hash=password_hash,
            rol=rol,
            activo=True,
        )
        self.db.add(nuevo)
        self.db.commit()
        self.db.refresh(nuevo)
        return nuevo

    def listar_todos(self) -> list[Usuario]:
        return self.db.query(Usuario).order_by(Usuario.id.desc()).all()

    def actualizar_rol(self, usuario_id: int, nuevo_rol: str) -> Usuario | None:
        usuario = self.db.query(Usuario).filter(Usuario.id == usuario_id).first()
        if not usuario:
            return None
        usuario.rol = nuevo_rol
        self.db.commit()
        self.db.refresh(usuario)
        return usuario