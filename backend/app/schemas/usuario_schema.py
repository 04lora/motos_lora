from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator


class LoginRequest(BaseModel):
    correo: EmailStr
    contrasena: str


class RegistroRequest(BaseModel):
    correo: EmailStr
    contrasena: str
    confirmarClave: Optional[str] = None
    nombres: Optional[str] = None
    apellidos: Optional[str] = None
    nombre: Optional[str] = None
    tipoDocumento: str = "CC"
    numeroDocumento: str
    telefono: str
    ciudad: str = "Medellín"
    aceptaTerminos: bool = False
    aceptaDatos: bool = False

    @field_validator("aceptaTerminos")
    @classmethod
    def validar_terminos(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Debes aceptar los Términos y Condiciones.")
        return v

    @field_validator("aceptaDatos")
    @classmethod
    def validar_datos(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Debes autorizar el Tratamiento de Datos Personales.")
        return v


class SolicitarRecuperacionRequest(BaseModel):
    correo: EmailStr


class ConfirmarRecuperacionRequest(BaseModel):
    correo: EmailStr
    codigo: str
    nueva_contrasena: str
    confirmar_contrasena: str


class RecuperarContrasenaRequest(BaseModel):
    correo: EmailStr
    nueva_contrasena: str
    confirmar_contrasena: str


class LoginResponse(BaseModel):
    id: int
    nombre: str
    correo: str
    rol: str

    class Config:
        from_attributes = True


class UsuarioResponse(BaseModel):
    id: int
    nombre: str
    nombres: Optional[str] = None
    apellidos: Optional[str] = None
    tipo_documento: Optional[str] = None
    numero_documento: Optional[str] = None
    telefono: Optional[str] = None
    ciudad: Optional[str] = None
    acepta_terminos: Optional[bool] = False
    acepta_datos: Optional[bool] = False
    correo: str
    rol: Optional[str] = "cliente"
    activo: Optional[bool] = True

    class Config:
        from_attributes = True


class ActualizarRolRequest(BaseModel):
    rol: str
    admin_id: Optional[int] = None