from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.conexion import get_db
from app.schemas.usuario_schema import (
    ConfirmarRecuperacionRequest,
    LoginRequest,
    LoginResponse,
    RecuperarContrasenaRequest,
    RegistroRequest,
    SolicitarRecuperacionRequest,
)
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Autenticación"])


@router.post("/login", response_model=LoginResponse)
def iniciar_sesion(datos: LoginRequest, db: Session = Depends(get_db)):
    servicio = AuthService(db)
    return servicio.login(datos)


@router.post("/registro", response_model=LoginResponse, status_code=201)
def registrar_usuario(datos: RegistroRequest, db: Session = Depends(get_db)):
    servicio = AuthService(db)
    return servicio.registrar(datos)


@router.post("/solicitar-recuperacion")
def solicitar_recuperacion(
    datos: SolicitarRecuperacionRequest, db: Session = Depends(get_db)
):
    servicio = AuthService(db)
    return servicio.solicitar_recuperacion(datos)


@router.post("/confirmar-recuperacion")
def confirmar_recuperacion(
    datos: ConfirmarRecuperacionRequest, db: Session = Depends(get_db)
):
    servicio = AuthService(db)
    return servicio.confirmar_recuperacion(datos)


@router.post("/recuperar-contrasena")
def recuperar_contrasena(
    datos: RecuperarContrasenaRequest, db: Session = Depends(get_db)
):
    servicio = AuthService(db)
    return servicio.recuperar_contrasena(datos)