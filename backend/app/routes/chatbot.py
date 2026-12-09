from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.conexion import get_db
from app.models.moto import Moto
from app.models.pedido import Pedido
from app.models.servicio import Servicio
from app.schemas.pedido_schema import ChatbotConsultaRequest

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])

FAQ_ITEMS = [
    {
        "pregunta": "¿Qué horarios de atención tienen?",
        "respuesta": "Atendemos de lunes a sábado de 8:00 a. m. a 6:00 p. m.",
    },
    {
        "pregunta": "¿Cómo compro o reservo una motocicleta?",
        "respuesta": "Explora el catálogo en Productos, agrega al carrito o abre el detalle, revisa el Checkout y completa el pago en la pasarela de pruebas.",
    },
    {
        "pregunta": "¿Qué métodos de pago manejan?",
        "respuesta": "Integramos pasarela de pagos electrónica (Wompi en modo pruebas/Sandbox) y coordinación directa de compra.",
    },
    {
        "pregunta": "¿Qué servicios de taller y asesoría ofrecen?",
        "respuesta": "Ofrecemos mantenimiento preventivo, peritaje técnico y asesoría de compra/financiación en la sección Servicios.",
    },
]


@router.get("/faq")
def obtener_faq():
    return {"preguntas_frecuentes": FAQ_ITEMS}


@router.post("/consulta")
def responder_consulta(datos: ChatbotConsultaRequest, db: Session = Depends(get_db)):
    texto = (datos.mensaje or "").strip().lower()

    if not texto:
        return {
            "respuesta": "Hola, soy el asistente virtual de Motos Lora. Pregúntame sobre motos, precios, servicios, horarios, ubicación, pagos o tus pedidos."
        }

    if any(p in texto for p in ("horario", "hora", "abren", "cierran", "atencion", "atención")):
        return {
            "respuesta": "Nuestro horario de atención es de lunes a sábado de 8:00 a. m. a 6:00 p. m."
        }

    if any(p in texto for p in ("ubicacion", "ubicación", "direccion", "dirección", "donde quedan", "dónde quedan", "medellin", "medellín")):
        return {
            "respuesta": "Operamos en el área metropolitana de Medellín (Antioquia). Puedes escribirnos también por nuestra sección de Contacto o WhatsApp."
        }

    if any(p in texto for p in ("pago", "pagar", "wompi", "tarjeta", "nequi", "pse", "cuota", "financi")):
        return {
            "respuesta": "Contamos con flujo de Checkout y pasarela de pagos en ambiente de pruebas (Wompi Sandbox), soportando estados Pendiente, Aprobada, Rechazada y Cancelada."
        }

    if any(p in texto for p in ("servicio", "taller", "mantenimiento", "peritaje", "aceite", "freno")):
        servicios = db.query(Servicio).filter(Servicio.disponible.is_(True)).all()
        if servicios:
            nombres = ", ".join(f"{s.nombre} (${s.precio:,.0f})" if s.precio > 0 else s.nombre for s in servicios)
            return {
                "respuesta": f"Servicios disponibles: {nombres}. Revisa la pestaña Servicios para ver condiciones y solicitarlos."
            }
        return {
            "respuesta": "Ofrecemos mantenimiento preventivo, peritaje técnico y asesoría de compra. Visita la sección Servicios para más detalles."
        }

    if any(p in texto for p in ("moto", "producto", "catalogo", "catálogo", "precio", "disponible", "stock")):
        motos = db.query(Moto).all()
        if motos:
            resumen = ", ".join(f"{m.nombre} (${m.precio:,.0f})" for m in motos[:5])
            return {
                "respuesta": f"Tenemos modelos como: {resumen}. Entra a Productos para ver stock, categorías y agregar al carrito."
            }
        return {
            "respuesta": "Puedes consultar nuestro catálogo de motocicletas y accesorios en la pestaña Productos."
        }

    if any(p in texto for p in ("pedido", "compra", "orden", "estado de mi", "mis pedidos")):
        if datos.usuario_id:
            pedidos = (
                db.query(Pedido)
                .filter(Pedido.usuario_id == datos.usuario_id)
                .order_by(Pedido.id.desc())
                .limit(3)
                .all()
            )
            if pedidos:
                detalle = "; ".join(
                    f"Pedido #{p.id}: estado '{p.estado}', pago '{p.estado_pago}', total ${p.total:,.0f}"
                    for p in pedidos
                )
                return {"respuesta": f"Tus pedidos recientes: {detalle}."}
            return {"respuesta": "Aún no tienes pedidos registrados en tu cuenta."}
        return {
            "respuesta": "Para consultar el estado general de tus pedidos, inicia sesión en tu cuenta y revisa tu panel de cliente."
        }

    if any(p in texto for p in ("hola", "buenas", "ayuda", "menu", "menú")):
        return {
            "respuesta": "¡Hola! Bienvenido a Motos Lora. Puedo ayudarte con: catálogo y precios de motos, servicios de taller, horarios, ubicación, proceso de compra, pagos y estado de tus pedidos."
        }

    return {
        "respuesta": "No logré entender del todo tu consulta. Intenta preguntar por horarios, ubicación, motos/precios, servicios, métodos de pago, proceso de compra o tus pedidos."
    }