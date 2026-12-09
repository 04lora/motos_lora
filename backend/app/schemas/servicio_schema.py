from typing import Optional
from pydantic import BaseModel, Field


class ServicioCrear(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    descripcion: str = ""
    caracteristicas: str = ""
    condiciones: str = ""
    precio: float = Field(default=0.0, ge=0)
    disponible: bool = True
    imagen: str = ""


class ServicioActualizar(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    descripcion: str = ""
    caracteristicas: str = ""
    condiciones: str = ""
    precio: float = Field(default=0.0, ge=0)
    disponible: bool = True
    imagen: str = ""


class ServicioResponse(BaseModel):
    id: int
    nombre: str
    descripcion: str = ""
    caracteristicas: str = ""
    condiciones: str = ""
    precio: float = 0.0
    disponible: Optional[bool] = True
    imagen: str = ""

    class Config:
        from_attributes = True