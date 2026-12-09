from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.conexion import get_db
from app.repositories.moto_repository import MotoRepository
from app.schemas.moto_schema import MotoActualizar, MotoCrear, MotoResponse

router = APIRouter(prefix="/motos", tags=["Motos"])


@router.get("/", response_model=list[MotoResponse])
def listar_motos(db: Session = Depends(get_db)):
    return MotoRepository(db).listar_todas()


@router.get("/{moto_id}", response_model=MotoResponse)
def obtener_moto(moto_id: int, db: Session = Depends(get_db)):
    moto = MotoRepository(db).obtener_por_id(moto_id)
    if not moto:
        raise HTTPException(status_code=404, detail="Motocicleta no encontrada.")
    return moto


@router.post("/", response_model=MotoResponse, status_code=status.HTTP_201_CREATED)
def crear_moto(datos: MotoCrear, db: Session = Depends(get_db)):
    return MotoRepository(db).crear(
        nombre=datos.nombre,
        precio=datos.precio,
        descripcion=datos.descripcion,
        imagen=datos.imagen,
        categoria=datos.categoria,
        stock=datos.stock,
        activo=datos.activo,
    )


@router.put("/{moto_id}", response_model=MotoResponse)
def editar_moto(moto_id: int, datos: MotoActualizar, db: Session = Depends(get_db)):
    actualizada = MotoRepository(db).actualizar(
        moto_id=moto_id,
        nombre=datos.nombre,
        precio=datos.precio,
        descripcion=datos.descripcion,
        imagen=datos.imagen,
        categoria=datos.categoria,
        stock=datos.stock,
        activo=datos.activo,
    )
    if not actualizada:
        raise HTTPException(status_code=404, detail="Motocicleta no encontrada.")
    return actualizada


@router.delete("/{moto_id}")
def eliminar_moto(moto_id: int, db: Session = Depends(get_db)):
    repo = MotoRepository(db)
    if not repo.obtener_por_id(moto_id):
        raise HTTPException(status_code=404, detail="Motocicleta no encontrada.")
    if repo.esta_en_pedido_activo(moto_id):
        raise HTTPException(
            status_code=400,
            detail="moto_en_uso",
        )
    repo.eliminar(moto_id)
    return {"mensaje": "Motocicleta eliminada correctamente del inventario."}