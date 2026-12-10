import { useState } from 'react';
import './App.css';
import Header from './componentes/Header';
import Footer from './componentes/Footer';
import Login from './componentes/Login';
import Registro from './componentes/Registro';
import RecuperarContrasena from './componentes/RecuperarContrasena';
import BotonWhatsapp from './componentes/BotonWhatsapp';
import ChatBot from './componentes/ChatBot';
import Index from './paginas/Index';
import Productos from './paginas/Productos';
import DetalleProductos from './paginas/DetalleProductos';
import Servicios from './paginas/Servicios';
import Carrito from './paginas/Carrito';
import Checkout from './paginas/Checkout';
import QuienesSomos from './paginas/QuienesSomos';
import Contacto from './paginas/Contacto';
import PanelAdmin from './paginas/PanelAdmin';
import PanelEmpleado from './paginas/PanelEmpleado';
import PanelCliente from './paginas/PanelCliente';

const CLAVE_CARRITO = 'motoslora_carrito';

function normalizarRol(rol) {
  const valor = (rol || 'cliente').trim().toLowerCase();
  if (valor === 'admin' || valor === 'administrador') return 'administrador';
  if (valor === 'empleado' || valor === 'vendedor') return 'empleado';
  return 'cliente';
}

function obtenerVistaPorRol(rol) {
  const limpio = normalizarRol(rol);
  if (limpio === 'administrador') return 'admin';
  if (limpio === 'empleado') return 'empleado';
  return 'cliente';
}

function obtenerSesionInicial() {
  const sesionGuardada =
    localStorage.getItem('motoslora_sesion') ||
    sessionStorage.getItem('motoslora_sesion');
  if (!sesionGuardada) return null;

  try {
    const parsed = JSON.parse(sesionGuardada);
    return { ...parsed, rol: normalizarRol(parsed?.rol) };
  } catch {
    localStorage.removeItem('motoslora_sesion');
    sessionStorage.removeItem('motoslora_sesion');
    return null;
  }
}

function obtenerCarritoInicial() {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO);
    const parsed = guardado ? JSON.parse(guardado) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [vista, setVista] = useState('inicio');
  const [usuario, setUsuario] = useState(obtenerSesionInicial);
  const [exitoCompra, setExitoCompra] = useState(false);
  const [carrito, setCarrito] = useState(obtenerCarritoInicial);
  const [motoSeleccionada, setMotoSeleccionada] = useState(null);

  const rolActual = usuario ? normalizarRol(usuario.rol) : null;
  const esVistaAdmin = vista === 'admin' && rolActual === 'administrador';
  const esVistaEmpleado = vista === 'empleado' && rolActual === 'empleado';
  const esVistaCliente = vista === 'cliente' && Boolean(usuario);
  const ocultarChromeGlobal = esVistaAdmin || esVistaEmpleado || esVistaCliente;

  const guardarCarrito = (nuevoCarrito) => {
    setCarrito(nuevoCarrito);
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(nuevoCarrito));
  };

  const agregarAlCarrito = (moto, cantidad = 1) => {
    if (!moto?.id) return;
    const stockMax =
      typeof moto.stock === 'number' && moto.stock > 0 ? moto.stock : 99;
    const cantAgregar = Math.max(1, Number(cantidad || 1));

    const existente = carrito.find((item) => item.id === moto.id);
    let actualizado;

    if (existente) {
      const nuevaCant = Math.min(
        stockMax,
        Number(existente.cantidad || 1) + cantAgregar
      );
      actualizado = carrito.map((item) =>
        item.id === moto.id ? { ...item, cantidad: nuevaCant } : item
      );
    } else {
      actualizado = [
        ...carrito,
        {
          id: moto.id,
          nombre: moto.nombre,
          categoria: moto.categoria || 'General',
          precio: Number(moto.precio || 0),
          stock: stockMax,
          imagen: moto.imagen || '',
          cantidad: Math.min(stockMax, cantAgregar),
        },
      ];
    }

    guardarCarrito(actualizado);
  };

  const cambiarCantidadCarrito = (motoId, nuevaCantidad) => {
    const cant = Number(nuevaCantidad || 1);
    if (cant <= 0) {
      eliminarDelCarrito(motoId);
      return;
    }

    const actualizado = carrito.map((item) => {
      if (item.id !== motoId) return item;
      const maxStock =
        typeof item.stock === 'number' && item.stock > 0 ? item.stock : 99;
      return { ...item, cantidad: Math.min(maxStock, cant) };
    });

    guardarCarrito(actualizado);
  };

  const eliminarDelCarrito = (motoId) => {
    guardarCarrito(carrito.filter((item) => item.id !== motoId));
  };

  const vaciarCarrito = () => {
    guardarCarrito([]);
  };

  const cantidadTotalCarrito = carrito.reduce(
    (acc, item) => acc + Number(item.cantidad || 1),
    0
  );

  const cambiarVista = (nuevaVista) => {
    if (nuevaVista !== 'cliente') {
      setExitoCompra(false);
    }
    setVista(nuevaVista);
  };

  const manejarVerDetalle = (moto) => {
    setMotoSeleccionada(moto);
    setVista('detalle_producto');
  };

  const manejarLoginExitoso = (datosUsuario, recordarme) => {
    const rol = normalizarRol(datosUsuario?.rol);
    const usuarioLimpio = { ...datosUsuario, rol };

    setUsuario(usuarioLimpio);
    localStorage.removeItem('motoslora_sesion');
    sessionStorage.removeItem('motoslora_sesion');

    if (recordarme) {
      localStorage.setItem('motoslora_sesion', JSON.stringify(usuarioLimpio));
    } else {
      sessionStorage.setItem('motoslora_sesion', JSON.stringify(usuarioLimpio));
    }

    setExitoCompra(false);
    setVista(obtenerVistaPorRol(rol));
  };

  const cerrarSesion = () => {
    setUsuario(null);
    setExitoCompra(false);
    localStorage.removeItem('motoslora_sesion');
    sessionStorage.removeItem('motoslora_sesion');
    setVista('inicio');
  };

  const manejarCompraExitosa = () => {
    setExitoCompra(true);
    setVista('cliente');
  };

  return (
    <>
      {!ocultarChromeGlobal && (
        <Header
          vista={vista}
          setVista={cambiarVista}
          usuario={usuario}
          cerrarSesion={cerrarSesion}
          cantidadCarrito={cantidadTotalCarrito}
        />
      )}

      {vista === 'inicio' && (
        <Index setVista={cambiarVista} usuario={usuario} />
      )}
      {vista === 'productos' && (
        <Productos
          usuario={usuario}
          setVista={cambiarVista}
          onAgregarCarrito={agregarAlCarrito}
          onVerDetalle={manejarVerDetalle}
        />
      )}
      {vista === 'detalle_producto' && (
        <DetalleProductos
          motoSeleccionada={motoSeleccionada}
          setVista={cambiarVista}
          onAgregarCarrito={agregarAlCarrito}
        />
      )}
      {vista === 'servicios' && (
        <Servicios usuario={usuario} setVista={cambiarVista} />
      )}
      {vista === 'carrito' && (
        <Carrito
          carrito={carrito}
          setVista={cambiarVista}
          onCambiarCantidad={cambiarCantidadCarrito}
          onEliminarItem={eliminarDelCarrito}
          onVaciarCarrito={vaciarCarrito}
        />
      )}
      {vista === 'checkout' && (
        <Checkout
          usuario={usuario}
          carrito={carrito}
          setVista={cambiarVista}
          onVaciarCarrito={vaciarCarrito}
          onCompraExitosa={manejarCompraExitosa}
        />
      )}
      {vista === 'nosotros' && <QuienesSomos setVista={cambiarVista} />}
      {vista === 'contacto' && <Contacto />}

      {vista === 'login' && (
        <Login
          onLoginExitoso={manejarLoginExitoso}
          onAbrirRegistro={() => cambiarVista('registro')}
          onAbrirRecuperar={() => cambiarVista('recuperar')}
        />
      )}

      {vista === 'registro' && (
        <Registro
          onRegistroExitoso={(nuevoUsuario) =>
            manejarLoginExitoso(nuevoUsuario, false)
          }
          onVolverLogin={() => cambiarVista('login')}
        />
      )}

      {vista === 'recuperar' && (
        <RecuperarContrasena onVolverLogin={() => cambiarVista('login')} />
      )}

      {esVistaAdmin && (
        <PanelAdmin
          usuario={usuario}
          setVista={cambiarVista}
          cerrarSesion={cerrarSesion}
        />
      )}

      {esVistaEmpleado && (
        <PanelEmpleado
          usuario={usuario}
          setVista={cambiarVista}
          cerrarSesion={cerrarSesion}
        />
      )}

      {esVistaCliente && (
        <PanelCliente
          usuario={usuario}
          setVista={cambiarVista}
          cerrarSesion={cerrarSesion}
          exitoCompra={exitoCompra}
        />
      )}

      {!ocultarChromeGlobal && <Footer setVista={cambiarVista} />}

      {!ocultarChromeGlobal && <ChatBot usuario={usuario} />}

      {!ocultarChromeGlobal && (
        <BotonWhatsapp
          telefono="573003543886"
          mensaje="Hola Motos Lora, me gustaría consultar disponibilidad y precios."
        />
      )}
    </>
  );
}