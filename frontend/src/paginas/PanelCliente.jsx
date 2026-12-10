import { useState, useEffect } from 'react';
import { obtenerUrlImagenMoto } from '../utils/imagenMoto';

export default function PanelCliente({
  usuario,
  setVista,
  cerrarSesion,
  exitoCompra,
}) {
  const [seccionActiva, setSeccionActiva] = useState('pedidos');
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const cargarPedidos = async () => {
      if (!usuario?.id) {
        setCargando(false);
        return;
      }

      setCargando(true);
      setErrorMsg('');
      try {
        const baseUrl =
          import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
        const resp = await fetch(`${baseUrl}/pedidos/cliente/${usuario.id}`);
        if (!resp.ok) throw new Error();
        const data = await resp.json();
        setPedidos(Array.isArray(data) ? data : []);
      } catch {
        setErrorMsg('No se pudieron cargar tus pedidos.');
      } finally {
        setCargando(false);
      }
    };

    cargarPedidos();
  }, [usuario?.id]);

  const formatearPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-CO');

  const formatearFecha = (fechaIso) => {
    if (!fechaIso) return '-';
    return new Date(fechaIso).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const obtenerEstadoVisible = (pedido) => {
    const estadoPedido = (pedido.estado || '').trim();
    const estadoPago = (pedido.estado_pago || '').trim();

    if (estadoPedido) return estadoPedido;
    if (estadoPago.toLowerCase() === 'aprobada') return 'Aprobado';
    if (estadoPago.toLowerCase() === 'rechazada') return 'Rechazado';
    if (estadoPago.toLowerCase() === 'cancelada') return 'Cancelado';
    return 'Pendiente';
  };

  const badgeEstado = (estadoVisible) => {
    const limpio = estadoVisible.toLowerCase();
    if (limpio === 'aprobado' || limpio === 'aprobada')
      return 'badge bg-info text-dark px-3 py-2';
    if (limpio === 'entregado') return 'badge bg-success text-white px-3 py-2';
    if (
      limpio === 'cancelado' ||
      limpio === 'cancelada' ||
      limpio === 'rechazado' ||
      limpio === 'rechazada'
    )
      return 'badge bg-danger text-white px-3 py-2';
    return 'badge bg-warning text-dark px-3 py-2';
  };

  return (
    <div className="bg-light text-dark min-vh-100">
      <div className="d-flex flex-column flex-lg-row align-items-lg-start min-vh-100">
        {/* SIDEBAR */}
        <aside
          className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white shadow"
          style={{
            width: '100%',
            maxWidth: '260px',
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflowY: 'auto',
          }}
        >
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              setVista('inicio');
            }}
            className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-light text-decoration-none"
          >
            <span className="fs-4 fw-bold text-danger">
              <i className="bi bi-bicycle"></i> Motos Lora
            </span>
          </a>

          <hr className="text-secondary" />

          <ul className="nav nav-pills flex-column mb-auto gap-1">
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setVista('inicio')}
                className="nav-link text-white w-100 text-start"
              >
                <i className="bi bi-house-door me-2"></i> Inicio Web
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccionActiva('pedidos')}
                className={`nav-link text-white w-100 text-start ${
                  seccionActiva === 'pedidos' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-bag-check me-2"></i> Mis Pedidos
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setVista('productos')}
                className="nav-link text-white w-100 text-start"
              >
                <i className="bi bi-shop me-2"></i> Ver Catálogo
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setVista('servicios')}
                className="nav-link text-white w-100 text-start"
              >
                <i className="bi bi-tools me-2"></i> Servicios
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setVista('contacto')}
                className="nav-link text-white w-100 text-start"
              >
                <i className="bi bi-telephone me-2"></i> Contacto
              </button>
            </li>
          </ul>

          <hr className="text-secondary" />

          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-items-center text-light">
              <i className="bi bi-person-circle fs-4 me-2 text-info"></i>
              <strong className="text-truncate">
                {usuario?.nombre || usuario?.correo || 'Cliente'}
              </strong>
            </div>
            {cerrarSesion && (
              <button
                type="button"
                onClick={cerrarSesion}
                className="btn btn-outline-danger btn-sm text-start"
              >
                <i className="bi bi-box-arrow-right me-2"></i>Cerrar Sesión
              </button>
            )}
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main className="flex-grow-1 p-4">
          <div className="container-fluid">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
              <h2 className="fw-bold text-dark mb-0">
                <i className="bi bi-bag-check-fill text-danger"></i> Mis Pedidos
              </h2>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setVista('servicios')}
                  className="btn btn-outline-dark btn-sm"
                >
                  <i className="bi bi-tools me-1"></i> Solicitar Servicio
                </button>
                <button
                  type="button"
                  onClick={() => setVista('productos')}
                  className="btn btn-danger btn-sm"
                >
                  <i className="bi bi-plus-lg"></i> Explorar Catálogo
                </button>
              </div>
            </div>

            {exitoCompra && (
              <div
                className="alert alert-success alert-dismissible fade show"
                role="alert"
              >
                ¡Pedido registrado con éxito! Aquí puedes revisar su estado.
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-danger" role="alert">
                {errorMsg}
              </div>
            )}

            {cargando ? (
              <div className="text-center py-4">Cargando tus pedidos...</div>
            ) : pedidos.length > 0 ? (
              <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-dark">
                      <tr>
                        <th>Nº Pedido</th>
                        <th>Motocicleta</th>
                        <th>Destino</th>
                        <th>Fecha</th>
                        <th>Total</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pedidos.map((pedido) => {
                        const urlFoto = obtenerUrlImagenMoto(pedido.imagen);
                        const estadoVisible = obtenerEstadoVisible(pedido);
                        return (
                          <tr key={pedido.pedido_id}>
                            <td className="fw-bold">#{pedido.pedido_id}</td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                {urlFoto && (
                                  <img
                                    src={urlFoto}
                                    alt={pedido.moto_nombre || 'Moto'}
                                    style={{
                                      width: '55px',
                                      height: '38px',
                                      objectFit: 'cover',
                                    }}
                                    className="rounded"
                                  />
                                )}
                                <span className="fw-medium">
                                  {pedido.moto_nombre}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className="fw-medium">
                                {pedido.ciudad || 'Medellín'}
                              </div>
                              <small className="text-muted">
                                {pedido.departamento || 'Antioquia'}
                              </small>
                            </td>
                            <td className="text-muted small">
                              {formatearFecha(pedido.fecha)}
                            </td>
                            <td className="text-success fw-bold">
                              ${formatearPrecio(pedido.total)}
                            </td>
                            <td>
                              <span className={badgeEstado(estadoVisible)}>
                                {estadoVisible}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="alert alert-info text-center py-4" role="alert">
                Aún no tienes pedidos realizados. ¡Visita nuestro catálogo para
                elegir tu moto!
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}