from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.conexion import get_db
from app.models.usuario import Usuario

router = APIRouter(prefix="/admin", tags=["Administración"])

ROLES_PERMITIDOS = {
    "admin": "Admin",
    "empleado": "Empleado",
    "cliente": "Cliente",
}


class ActualizarRol(BaseModel):
    rol: str


class ActualizarEstadoUsuario(BaseModel):
    activo: bool


@router.get("/usuarios")
def listar_usuarios(db: Session = Depends(get_db)):
    usuarios = db.query(Usuario).order_by(Usuario.id.asc()).all()
    return [
        {
            "id": u.id,
            "nombre": u.nombre,
            "correo": u.correo,
            "telefono": u.telefono,
            "ciudad": u.ciudad,
            "rol": u.rol,
            "activo": u.activo,
        }
        for u in usuarios
    ]


@router.patch("/usuarios/{usuario_id}/rol")
def actualizar_rol_usuario(
    usuario_id: int,
    datos: ActualizarRol,
    db: Session = Depends(get_db),
):
    rol_normalizado = ROLES_PERMITIDOS.get(datos.rol.strip().lower())
    if not rol_normalizado:
        raise HTTPException(
            status_code=400,
            detail="Rol no válido. Usa Admin, Empleado o Cliente.",
        )

    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    usuario.rol = rol_normalizado
    db.commit()
    db.refresh(usuario)

    return {
        "mensaje": "Rol actualizado correctamente.",
        "id": usuario.id,
        "rol": usuario.rol,
    }


@router.patch("/usuarios/{usuario_id}/estado")
def actualizar_estado_usuario(
    usuario_id: int,
    datos: ActualizarEstadoUsuario,
    db: Session = Depends(get_db),
):
    usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    usuario.activo = datos.activo
    db.commit()
    db.refresh(usuario)

    return {
        "mensaje": "Estado actualizado correctamente.",
        "id": usuario.id,
        "activo": usuario.activo,
    }