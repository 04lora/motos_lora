# Motos Lora — Plataforma E-Commerce y Gestión de Servicios

Aplicación web full-stack de comercio electrónico para la venta de motocicletas y solicitud de servicios técnicos, desarrollada como **Tercer Entregable** del programa Análisis y Desarrollo de Software (ADSO - SENA, Ficha 3504434)[cite: 1].

## Arquitectura y Tecnologías

- **Frontend:** React, Vite, Bootstrap 5, React Hooks (`localStorage` para persistencia de carrito y sesión)[cite: 1, 3].
- **Backend:** FastAPI (Python), Uvicorn, Pydantic[cite: 1, 7].
- **Base de Datos:** Base de datos relacional alojada en la nube[cite: 1, 6].
- **Integraciones:** Simulación de pasarela de pagos (Wompi Sandbox) y Asistente Virtual (Chatbot) para atención al cliente[cite: 1, 4, 5].

## Estructura del Repositorio

```text
├── backend/              # API REST en FastAPI y conexión a base de datos
│   ├── main.py
│   └── requirements.txt
├── frontend/             # Aplicación cliente en React + Vite
│   ├── src/
│   └── package.json
├── .env.example          # Plantilla de variables de entorno
├── .gitignore            # Archivos y carpetas excluidos de Git
└── README.md             # Documentación principal del proyecto