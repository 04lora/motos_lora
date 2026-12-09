import { useState } from 'react';

function obtenerVistaPanel(rol) {
  const limpio = (rol || 'cliente').trim().toLowerCase();
  if (limpio === 'admin' || limpio === 'administrador') return 'admin';
  if (limpio === 'empleado' || limpio === 'vendedor') return 'empleado';
  return 'cliente';
}

export default function Header({
  vista,
  setVista,
  usuario,
  cerrarSesion,
  cantidadCarrito = 0,
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const irA = (nuevaVista) => (e) => {
    e.preventDefault();
    setMenuAbierto(false);
    setVista(nuevaVista);
    window.scrollTo(0, 0);
  };

  const vistaPanel = usuario ? obtenerVistaPanel(usuario.rol) : null;

  return (
    <nav
      className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top sombra py-2"
      style={{ zIndex: 1030 }}
    >
      <div className="container d-flex align-items-center justify-content-between">
        <a
          className="navbar-brand fw-bold logo m-0"
          href="#inicio"
          onClick={irA('inicio')}
        >
          <i className="bi bi-bicycle me-1"></i> Motos Lora
        </a>

        <button
          type="button"
          className="navbar-toggler d-lg-none"
          onClick={() => setMenuAbierto((prev) => !prev)}
          aria-label="Alternar navegación"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className={`${
            menuAbierto ? 'd-block' : 'd-none'
          } d-lg-flex align-items-center justify-content-end w-100 mt-2 mt-lg-0`}
        >
          <ul className="navbar-nav align-items-lg-center gap-lg-2 ms-auto">
            <li className="nav-item">
              <a
                className={`nav-link ${vista === 'inicio' ? 'active' : ''}`}
                href="#inicio"
                onClick={irA('inicio')}
              >
                Inicio
              </a>
            </li>
            <li className="nav-item">
              <a
                className={`nav-link ${
                  vista === 'productos' || vista === 'detalle_producto'
                    ? 'active'
                    : ''
                }`}
                href="#productos"
                onClick={irA('productos')}
              >
                Productos
              </a>
            </li>
            <li className="nav-item">
              <a
                className={`nav-link ${vista === 'servicios' ? 'active' : ''}`}
                href="#servicios"
                onClick={irA('servicios')}
              >
                Servicios
              </a>
            </li>
            <li className="nav-item">
              <a
                className={`nav-link ${vista === 'nosotros' ? 'active' : ''}`}
                href="#nosotros"
                onClick={irA('nosotros')}
              >
                Nosotros
              </a>
            </li>
            <li className="nav-item">
              <a
                className={`nav-link ${vista === 'contacto' ? 'active' : ''}`}
                href="#contacto"
                onClick={irA('contacto')}
              >
                Contacto
              </a>
            </li>
            <li className="nav-item">
              <a
                className={`nav-link d-inline-flex align-items-center gap-1 ${
                  vista === 'carrito' || vista === 'checkout' ? 'active' : ''
                }`}
                href="#carrito"
                onClick={irA('carrito')}
              >
                <i className="bi bi-cart3"></i>
                <span>Carrito</span>
                {cantidadCarrito > 0 && (
                  <span className="badge rounded-pill text-bg-danger">
                    {cantidadCarrito}
                  </span>
                )}
              </a>
            </li>

            {!usuario ? (
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <a
                  className={`btn btn-sm ${
                    vista === 'login' ? 'btn-danger' : 'btn-outline-danger'
                  } px-3`}
                  href="#login"
                  onClick={irA('login')}
                >
                  <i className="bi bi-person-circle me-1"></i>
                  Iniciar sesión
                </a>
              </li>
            ) : (
              <>
                <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                  <a
                    className={`btn btn-sm ${
                      vista === vistaPanel ? 'btn-danger' : 'btn-outline-danger'
                    }`}
                    href={`#${vistaPanel}`}
                    onClick={irA(vistaPanel)}
                  >
                    <i className="bi bi-speedometer2 me-1"></i>
                    {vistaPanel === 'cliente' ? 'Mis compras' : 'Mi panel'}
                  </a>
                </li>
                <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                  <span className="nav-link text-light small m-0">
                    <i className="bi bi-person-check-fill text-success me-1"></i>
                    {usuario.correo}
                    {usuario.rol ? ` (${usuario.rol})` : ''}
                  </span>
                </li>
                <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                  <button
                    type="button"
                    className="btn btn-outline-light btn-sm"
                    onClick={cerrarSesion}
                  >
                    <i className="bi bi-box-arrow-right me-1"></i>
                    Cerrar sesión
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}