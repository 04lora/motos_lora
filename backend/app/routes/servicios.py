from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.conexion import get_db
from app.models.servicio import Servicio
from app.schemas.servicio_schema import ServicioActualizar, ServicioCrear, ServicioResponse

router = APIRouter(prefix="/servicios", tags=["Servicios"])

SERVICIOS_BASE = [
    {
        "nombre": "Mantenimiento Preventivo General",
        "descripcion": "Revisión completa de motor, frenos, transmisión, luces y niveles para uso diario o carretera.",
        "caracteristicas": "Cambio de aceite, calibración de frenos, tensión y lubricación de cadena, diagnóstico general.",
        "condiciones": "Sujeto a disponibilidad de taller; repuestos adicionales se cotizan previa aprobación.",
        "precio": 85000.0,
        "disponible": True,
        "imagen": "",
    },
    {
        "nombre": "Peritaje y Diagnóstico Técnico",
        "descripcion": "Evaluación mecánica y estética detallada para compra, venta o revisión de motocicletas.",
        "caracteristicas": "Inspección de chasis, suspensión, sistema eléctrico, compresión y prueba de ruta.",
        "condiciones": "Requiere agendamiento previo y presentación de documentos del vehículo.",
        "precio": 65000.0,
        "disponible": True,
        "imagen": "",
    },
    {
        "nombre": "Asesoría de Compra y Financiación",
        "descripcion": "Acompañamiento personalizado para elegir el modelo ideal según tu presupuesto, uso y movilidad.",
        "caracteristicas": "Comparativa de modelos, simulación de cuotas, trámite de matrícula y entrega.",
        "condiciones": "Asesoría sin costo; aprobación de crédito sujeta a evaluación de la entidad aliada.",
        "precio": 0.0,
        "disponible": True,
        "imagen": "",
    },
]


def _asegurar_servicios_base(db: Session):
    if db.query(Servicio).count() == 0:
        for item in SERVICIOS_BASE:
            db.add(Servicio(**item))
        db.commit()


@router.get("/", response_model=list[ServicioResponse])
def listar_servicios(db: Session = Depends(get_db)):
    _asegurar_servicios_base(db)
    return db.query(Servicio).order_by(Servicio.id.asc()).all()


@router.get("/{servicio_id}", response_model=ServicioResponse)
def obtener_servicio(servicio_id: int, db: Session = Depends(get_db)):
    servicio = db.query(Servicio).filter(Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    return servicio


@router.post("/", response_model=ServicioResponse, status_code=status.HTTP_201_CREATED)
def crear_servicio(datos: ServicioCrear, db: Session = Depends(get_db)):
    nuevo = Servicio(**datos.model_dump())
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo


@router.put("/{servicio_id}", response_model=ServicioResponse)
def actualizar_servicio(
    servicio_id: int, datos: ServicioActualizar, db: Session = Depends(get_db)
):
    servicio = db.query(Servicio).filter(Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    for campo, valor in datos.model_dump().items():
        setattr(servicio, campo, valor)
    db.commit()
    db.refresh(servicio)
    return servicio


@router.delete("/{servicio_id}")
def eliminar_servicio(servicio_id: int, db: Session = Depends(get_db)):
    servicio = db.query(Servicio).filter(Servicio.id == servicio_id).first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    db.delete(servicio)
    db.commit()
    return {"mensaje": "Servicio eliminado correctamente."}