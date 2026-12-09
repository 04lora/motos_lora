from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database.conexion import get_db
from app.models.contacto import MensajeContacto
from app.schemas.contacto import ContactoCreate, ContactoResponse

router = APIRouter(prefix="/contacto", tags=["Contacto"])


@router.post("/", response_model=ContactoResponse, status_code=201)
def crear_mensaje(datos: ContactoCreate, db: Session = Depends(get_db)):
    nuevo = MensajeContacto(
        nombre=datos.nombre.strip(),
        correo=datos.correo.strip(),
        moto=datos.moto.strip() if datos.moto else None,
        mensaje=datos.mensaje.strip(),
    )
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo


@router.get("/", response_model=List[ContactoResponse])
def listar_mensajes(db: Session = Depends(get_db)):
    return db.query(MensajeContacto).order_by(MensajeContacto.id.desc()).all()