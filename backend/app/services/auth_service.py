import hashlib
import os
import random
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.usuario import Usuario


def _hash_clave(clave: str) -> str:
    return hashlib.sha256(clave.encode("utf-8")).hexdigest()


def _enviar_correo_codigo(destinatario: str, codigo: str) -> bool:
    host = os.getenv("SMTP_HOST", "").strip()
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASSWORD", "").strip()
    remitente = os.getenv("SMTP_FROM", user).strip()

    if not host or not user or not password or not remitente:
        return False

    msg = EmailMessage()
    msg["Subject"] = "Motos Lora - Código de confirmación para recuperar contraseña"
    msg["From"] = remitente
    msg["To"] = destinatario
    msg.set_content(
        f"Hola,\n\n"
        f"Solicitaste restablecer tu contraseña en Motos Lora.\n"
        f"Tu código de confirmación es: {codigo}\n"
        f"Este código vence en 15 minutos.\n\n"
        f"Si no solicitaste este cambio, ignora este correo."
    )

    with smtplib.SMTP(host, port, timeout=15) as server:
        server.starttls()
        server.login(user, password)
        server.send_message(msg)

    return True


class AuthService:
    _codigos_recuperacion: dict[str, dict] = {}

    def __init__(self, db: Session):
        self.db = db

    @staticmethod
    def normalizar_rol(rol: str | None) -> str:
        valor = (rol or "cliente").strip().lower()
        if valor in ("admin", "administrador"):
            return "administrador"
        if valor in ("empleado", "vendedor"):
            return "empleado"
        return "cliente"

    def login(self, datos):
        correo_limpio = datos.correo.strip().lower()
        usuario = (
            self.db.query(Usuario)
            .filter(Usuario.correo == correo_limpio)
            .first()
        )

        if not usuario:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Correo o contraseña incorrectos.",
            )

        if hasattr(usuario, "activo") and not usuario.activo:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Esta cuenta se encuentra inactiva.",
            )

        clave_guardada = usuario.password_hash or ""
        clave_hash = _hash_clave(datos.contrasena)
        valida = (
            clave_guardada == datos.contrasena
            or clave_guardada == clave_hash
        )

        if not valida:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Correo o contraseña incorrectos.",
            )

        return {
            "id": usuario.id,
            "nombre": usuario.nombre,
            "correo": usuario.correo,
            "rol": usuario.rol or "Cliente",
        }

    def registrar(self, datos):
        correo_limpio = datos.correo.strip().lower()
        existente = (
            self.db.query(Usuario)
            .filter(Usuario.correo == correo_limpio)
            .first()
        )

        if existente:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe un usuario registrado con ese correo.",
            )

        if datos.confirmarClave is not None and datos.contrasena != datos.confirmarClave:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Las contraseñas no coinciden.",
            )

        nombres_limpios = (datos.nombres or "").strip()
        apellidos_limpios = (datos.apellidos or "").strip()
        nombre_armado = f"{nombres_limpios} {apellidos_limpios}".strip()
        nombre_final = nombre_armado or (datos.nombre or "").strip()

        if not nombre_final:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Los nombres y apellidos son obligatorios.",
            )

        if not nombres_limpios or not apellidos_limpios:
            partes = nombre_final.split(" ", 1)
            nombres_limpios = nombres_limpios or partes[0]
            apellidos_limpios = apellidos_limpios or (
                partes[1] if len(partes) > 1 else ""
            )

        nuevo_usuario = Usuario(
            nombre=nombre_final,
            nombres=nombres_limpios,
            apellidos=apellidos_limpios,
            tipo_documento=(datos.tipoDocumento or "CC").strip().upper(),
            numero_documento=datos.numeroDocumento.strip(),
            telefono=datos.telefono.strip(),
            ciudad=(datos.ciudad or "Medellín").strip(),
            acepta_terminos=bool(datos.aceptaTerminos),
            acepta_datos=bool(datos.aceptaDatos),
            correo=correo_limpio,
            password_hash=_hash_clave(datos.contrasena),
            rol="Cliente",
            activo=True,
        )
        self.db.add(nuevo_usuario)
        self.db.commit()
        self.db.refresh(nuevo_usuario)

        return {
            "id": nuevo_usuario.id,
            "nombre": nuevo_usuario.nombre,
            "nombres": nuevo_usuario.nombres,
            "apellidos": nuevo_usuario.apellidos,
            "tipo_documento": nuevo_usuario.tipo_documento,
            "numero_documento": nuevo_usuario.numero_documento,
            "telefono": nuevo_usuario.telefono,
            "ciudad": nuevo_usuario.ciudad,
            "acepta_terminos": nuevo_usuario.acepta_terminos,
            "acepta_datos": nuevo_usuario.acepta_datos,
            "correo": nuevo_usuario.correo,
            "rol": nuevo_usuario.rol or "Cliente",
        }

    def solicitar_recuperacion(self, datos):
        correo_limpio = datos.correo.strip().lower()
        usuario = (
            self.db.query(Usuario)
            .filter(Usuario.correo == correo_limpio)
            .first()
        )

        if not usuario:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No existe ninguna cuenta registrada con ese correo.",
            )

        codigo = f"{random.randint(100000, 999999)}"
        expira_en = datetime.now(timezone.utc) + timedelta(minutes=15)

        AuthService._codigos_recuperacion[correo_limpio] = {
            "codigo": codigo,
            "expira_en": expira_en,
        }

        enviado_smtp = False
        try:
            enviado_smtp = _enviar_correo_codigo(correo_limpio, codigo)
        except Exception as exc:
            print(f"[RECUPERACION LOCAL] Aviso SMTP: {exc}")

        if enviado_smtp:
            return {
                "mensaje": "Te enviamos un código de 6 dígitos a tu correo electrónico.",
                "modo_local": False,
            }

        print(
            f"[RECUPERACION LOCAL] Correo: {correo_limpio} | Código: {codigo}"
        )
        return {
            "mensaje": "Modo local activo (sin SMTP). Usa este código para confirmar tu cambio:",
            "modo_local": True,
            "codigo_local": codigo,
        }

    def confirmar_recuperacion(self, datos):
        correo_limpio = datos.correo.strip().lower()
        codigo_limpio = datos.codigo.strip()

        if len(datos.nueva_contrasena) < 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La contraseña debe tener al menos 6 caracteres.",
            )

        if datos.nueva_contrasena != datos.confirmar_contrasena:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La confirmación no coincide con la nueva contraseña.",
            )

        registro_codigo = AuthService._codigos_recuperacion.get(correo_limpio)
        if not registro_codigo:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Primero solicita el código de confirmación para este correo.",
            )

        if datetime.now(timezone.utc) > registro_codigo["expira_en"]:
            del AuthService._codigos_recuperacion[correo_limpio]
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El código de confirmación ha expirado. Solicita uno nuevo.",
            )

        if registro_codigo["codigo"] != codigo_limpio:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El código de confirmación es incorrecto.",
            )

        usuario = (
            self.db.query(Usuario)
            .filter(Usuario.correo == correo_limpio)
            .first()
        )

        if not usuario:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No existe ninguna cuenta registrada con ese correo.",
            )

        usuario.password_hash = _hash_clave(datos.nueva_contrasena)
        self.db.commit()
        del AuthService._codigos_recuperacion[correo_limpio]

        return {
            "mensaje": "Contraseña confirmada y actualizada correctamente. Ya puedes iniciar sesión."
        }

    def recuperar_contrasena(self, datos):
        if len(datos.nueva_contrasena) < 6:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La contraseña debe tener al menos 6 caracteres.",
            )

        if datos.nueva_contrasena != datos.confirmar_contrasena:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Las contraseñas no coinciden.",
            )

        correo_limpio = datos.correo.strip().lower()
        usuario = (
            self.db.query(Usuario)
            .filter(Usuario.correo == correo_limpio)
            .first()
        )

        if not usuario:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No existe ninguna cuenta registrada con ese correo.",
            )

        usuario.password_hash = _hash_clave(datos.nueva_contrasena)
        self.db.commit()

        return {
            "mensaje": "Contraseña actualizada correctamente. Ya puedes iniciar sesión."
        }