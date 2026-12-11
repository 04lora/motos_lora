from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.conexion import Base, engine
from app.models import contacto, moto, pedido, servicio, usuario  # noqa: F401
from app.routes import (
    admin,
    auth,
    chatbot,
    contacto as contacto_routes,
    motos,
    pagos,
    pedidos,
    servicios,
    usuarios,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Motos Lora API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://motos-lora-1.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(admin.router)
app.include_router(motos.router)
app.include_router(servicios.router)
app.include_router(pedidos.router)
app.include_router(pagos.router)
app.include_router(chatbot.router)
app.include_router(contacto_routes.router)


@app.get("/")
def root():
    return {"mensaje": "Backend Motos Lora conectado a la base de datos"}