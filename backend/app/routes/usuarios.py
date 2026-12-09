from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.conexion import get_db
from app.repositories.usuario_repository import UsuarioRepository
from app.schemas.usuario_schema import UsuarioResponse, ActualizarRolRequest
from app.services.auth_service import AuthService

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])

@router.get("/", response_model=list[UsuarioResponse])
def listar_usuarios(db: Session = Depends(get_db)):
    repo = UsuarioRepository(db)
    usuarios = repo.listar_todos()
    svc = AuthService(db)
    for u in usuarios:
        u.rol = svc.normalizar_rol(u.rol)
    return usuarios

@router.patch("/{usuario_id}/rol", response_model=UsuarioResponse)
def cambiar_rol(usuario_id: int, datos: ActualizarRolRequest, db: Session = Depends(get_db)):
    if datos.admin_id and datos.admin_id == usuario_id and datos.rol != "administrador":
        raise HTTPException(
            status_code=400,
            detail="Acción no permitida: No puedes cambiar tu propio rol de administrador.",
        )

    svc = AuthService(db)
    rol_limpio = svc.normalizar_rol(datos.rol)
    repo = UsuarioRepository(db)
    actualizado = repo.actualizar_rol(usuario_id, rol_limpio)
    if not actualizado:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")
    actualizado.rol = rol_limpio
    return actualizado