from typing import Optional
from pydantic import BaseModel, Field


class MotoCrear(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    categoria: str = Field(default="General", max_length=60)
    precio: float = Field(..., gt=0)
    stock: int = Field(default=10, ge=0)
    activo: bool = True
    descripcion: str = ""
    imagen: str = ""


class MotoActualizar(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=120)
    categoria: str = Field(default="General", max_length=60)
    precio: float = Field(..., gt=0)
    stock: int = Field(default=10, ge=0)
    activo: bool = True
    descripcion: str = ""
    imagen: str = ""


class MotoResponse(BaseModel):
    id: int
    nombre: str
    categoria: Optional[str] = "General"
    precio: float
    stock: Optional[int] = 10
    activo: Optional[bool] = True
    descripcion: str = ""
    imagen: str = ""

    class Config:
        from_attributes = True