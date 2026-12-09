from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class ContactoCreate(BaseModel):
    nombre: str
    correo: EmailStr
    moto: Optional[str] = None
    mensaje: str


class ContactoResponse(BaseModel):
    id: int
    nombre: str
    correo: str
    moto: Optional[str] = None
    mensaje: str
    fecha_envio: Optional[datetime] = None

    class Config:
        from_attributes = True