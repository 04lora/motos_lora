import { useState, useEffect } from 'react';
import { obtenerUrlImagenMoto } from '../utils/imagenMoto';

function extraerServicioDeMensaje(mensaje = '') {
  const match = mensaje.match(/^\[Servicio:\s*([^\]]+)\]\s*(.*)$/i);
  if (!match) return null;
  return {
    servicio: match[1].trim(),
    detalle: match[2].trim(),
  };
}

export default function PanelEmpleado({ usuario, setVista, cerrarSesion }) {
  const [seccionActiva, setSeccionActiva] = useState('pedidos');
  const [pedidos, setPedidos] = useState([]);
  const [estadosSeleccionados, setEstadosSeleccionados] = useState({});
  const [cargandoPedidos, setCargandoPedidos] = useState(true);

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [filtroFecha, setFiltroFecha] = useState('');

  const [solicitudesServicios, setSolicitudesServicios] = useState([]);
  const [cargandoServicios, setCargandoServicios] = useState(true);

  const [actualizado, setActualizado] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const cargarPedidos = async () => {
      setCargandoPedidos(true);
      try {
        const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/pedidos/empleado');
        if (!resp.ok) throw new Error();
        const data = await resp.json();
        const lista = Array.isArray(data) ? data : [];
        setPedidos(lista);
        setEstadosSeleccionados(
          Object.fromEntries(lista.map((p) => [p.pedido_id, p.estado]))
        );
      } catch {
        setErrorMsg('No se pudieron cargar los pedidos desde el servidor.');
      } finally {
        setCargandoPedidos(false);
      }
    };

    const cargarSolicitudesServicios = async () => {
      setCargandoServicios(true);
      try {
        const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/contacto/');
        if (!resp.ok) throw new Error();
        const data = await resp.json();
        const lista = Array.isArray(data) ? data : [];

        const soloServicios = lista
          .map((item, idx) => {
            const parseado = extraerServicioDeMensaje(item.mensaje || '');
            if (!parseado) return null;
            return {
              id: item.id ?? idx + 1,
              nombre: item.nombre || 'Cliente',
              correo: item.correo || '-',
              moto: item.moto || 'No especificada',
              servicio: parseado.servicio,
              detalle: parseado.detalle,
              fecha: item.fecha || item.creado_en || '',
            };
          })
          .filter(Boolean);

        setSolicitudesServicios(soloServicios);
      } catch {
        setSolicitudesServicios([]);
      } finally {
        setCargandoServicios(false);
      }
    };

    cargarPedidos();
    cargarSolicitudesServicios();
  }, []);

  const manejarCambioSelect = (pedidoId, nuevoEstado) => {
    setEstadosSeleccionados((prev) => ({
      ...prev,
      [pedidoId]: nuevoEstado,
    }));
  };

  const manejarActualizarEstado = async (e, pedidoId) => {
    e.preventDefault();
    setErrorMsg('');
    setActualizado(false);

    const estadoElegido = estadosSeleccionados[pedidoId] || 'Pendiente';

    try {
      const resp = await fetch(
        `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + ""}/pedidos/${pedidoId}/estado`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ estado: estadoElegido }),
        }
      );

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorMsg(data.detail || 'No se pudo actualizar el estado del pedido.');
        return;
      }

      setPedidos((prev) =>
        prev.map((item) =>
          item.pedido_id === pedidoId ? { ...item, estado: estadoElegido } : item
        )
      );
      setActualizado(true);
    } catch {
      setErrorMsg('Error de conexión con el servidor.');
    }
  };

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

  const pedidosFiltrados = pedidos.filter((pedido) => {
    const texto = busqueda.trim().toLowerCase();
    const estadoVisible = obtenerEstadoVisible(pedido);

    const coincideTexto =
      !texto ||
      String(pedido.pedido_id).toLowerCase().includes(texto) ||
      (pedido.cliente_nombre || '').toLowerCase().includes(texto) ||
      (pedido.cliente_email || '').toLowerCase().includes(texto) ||
      (pedido.moto_nombre || '').toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' ||
      estadoVisible.toLowerCase() === filtroEstado.toLowerCase();

    const fechaPedido = pedido.fecha
      ? new Date(pedido.fecha).toISOString().slice(0, 10)
      : '';
    const coincideFecha = !filtroFecha || fechaPedido === filtroFecha;

    return coincideTexto && coincideEstado && coincideFecha;
  });

  const totalVentasFiltradas = pedidosFiltrados.reduce(
    (acc, p) => acc + Number(p.total || 0),
    0
  );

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
                <i className="bi bi-box-seam me-2"></i> Gestión de Pedidos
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
                onClick={() => setSeccionActiva('servicios')}
                className={`nav-link text-white w-100 text-start ${
                  seccionActiva === 'servicios' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-tools me-2"></i> Ver Servicios
              </button>
            </li>
          </ul>

          <hr className="text-secondary" />

          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-items-center text-light">
              <i className="bi bi-person-badge fs-4 me-2 text-warning"></i>
              <strong className="text-truncate">
                {usuario?.nombre || usuario?.correo || 'Empleado'}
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
            {actualizado && (
              <div
                className="alert alert-success alert-dismissible fade show"
                role="alert"
              >
                ¡El estado del pedido se ha actualizado correctamente!
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setActualizado(false)}
                ></button>
              </div>
            )}

            {errorMsg && (
              <div
                className="alert alert-danger alert-dismissible fade show"
                role="alert"
              >
                {errorMsg}
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setErrorMsg('')}
                ></button>
              </div>
            )}

            {seccionActiva === 'pedidos' && (
              <>
                <h2 className="fw-bold text-dark mb-4">
                  <i className="bi bi-clipboard2-data-fill text-danger"></i>{' '}
                  Pedidos Realizados por Clientes
                </h2>

                {/* RESUMEN / REPORTE BÁSICO */}
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm rounded-4 p-3">
                      <div className="text-muted small">Pedidos Mostrados</div>
                      <div className="fs-4 fw-bold text-dark">
                        {pedidosFiltrados.length}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm rounded-4 p-3">
                      <div className="text-muted small">
                        Total Acumulado (Reporte)
                      </div>
                      <div className="fs-4 fw-bold text-success">
                        ${formatearPrecio(totalVentasFiltradas)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* FILTROS */}
                <div className="card border-0 shadow-sm rounded-4 p-3 mb-4">
                  <div className="row g-2 align-items-center">
                    <div className="col-md-5">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Buscar por Nº pedido, cliente o moto..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                      />
                    </div>
                    <div className="col-md-3">
                      <select
                        className="form-select form-select-sm"
                        value={filtroEstado}
                        onChange={(e) => setFiltroEstado(e.target.value)}
                      >
                        <option value="Todos">Todos los estados</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Aprobado">Aprobado</option>
                        <option value="Entregado">Entregado</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                    </div>
                    <div className="col-md-2">
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={filtroFecha}
                        onChange={(e) => setFiltroFecha(e.target.value)}
                      />
                    </div>
                    <div className="col-md-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm w-100"
                        onClick={() => {
                          setBusqueda('');
                          setFiltroEstado('Todos');
                          setFiltroFecha('');
                        }}
                      >
                        Limpiar
                      </button>
                    </div>
                  </div>
                </div>

                {cargandoPedidos ? (
                  <div className="text-center py-4">Cargando pedidos...</div>
                ) : pedidosFiltrados.length > 0 ? (
                  <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-dark">
                          <tr>
                            <th>Nº Pedido</th>
                            <th>Cliente</th>
                            <th>Motocicleta</th>
                            <th>Destino</th>
                            <th>Fecha</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acción / Cambiar Estado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pedidosFiltrados.map((pedido) => {
                            const urlFoto = obtenerUrlImagenMoto(pedido.imagen);
                            const estadoVisible = obtenerEstadoVisible(pedido);
                            return (
                              <tr key={pedido.pedido_id}>
                                <td className="fw-bold">#{pedido.pedido_id}</td>
                                <td>
                                  <div className="fw-semibold">
                                    {pedido.cliente_nombre}
                                  </div>
                                  <div className="text-muted small">
                                    {pedido.cliente_email}
                                  </div>
                                </td>
                                <td>
                                  <div className="d-flex align-items-center gap-2">
                                    {urlFoto && (
                                      <img
                                        src={urlFoto}
                                        alt="Moto"
                                        style={{
                                          width: '50px',
                                          height: '35px',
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
                                  <div className="text-muted small">
                                    {pedido.departamento || 'Antioquia'}
                                  </div>
                                  {pedido.direccion_entrega && (
                                    <div className="text-muted small">
                                      {pedido.direccion_entrega}
                                    </div>
                                  )}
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
                                <td>
                                  <form
                                    onSubmit={(e) =>
                                      manejarActualizarEstado(e, pedido.pedido_id)
                                    }
                                    className="d-flex gap-2 align-items-center"
                                  >
                                    <select
                                      value={
                                        estadosSeleccionados[pedido.pedido_id] ||
                                        pedido.estado
                                      }
                                      onChange={(e) =>
                                        manejarCambioSelect(
                                          pedido.pedido_id,
                                          e.target.value
                                        )
                                      }
                                      className="form-select form-select-sm"
                                      style={{ width: '130px' }}
                                    >
                                      <option value="Pendiente">Pendiente</option>
                                      <option value="Aprobado">Aprobado</option>
                                      <option value="Entregado">Entregado</option>
                                      <option value="Cancelado">Cancelado</option>
                                    </select>
                                    <button
                                      type="submit"
                                      className="btn btn-dark btn-sm"
                                    >
                                      Actualizar
                                    </button>
                                  </form>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div
                    className="alert alert-warning text-center py-4"
                    role="alert"
                  >
                    No hay pedidos que coincidan con los filtros actuales.
                  </div>
                )}
              </>
            )}

            {seccionActiva === 'servicios' && (
              <>
                <h2 className="fw-bold text-dark mb-4">
                  <i className="bi bi-tools text-danger"></i> Servicios
                  Solicitados por Clientes
                </h2>

                {cargandoServicios ? (
                  <div className="text-center py-4">
                    Cargando solicitudes de servicios...
                  </div>
                ) : solicitudesServicios.length > 0 ? (
                  <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-dark">
                          <tr>
                            <th>Nº</th>
                            <th>Cliente</th>
                            <th>Servicio</th>
                            <th>Motocicleta</th>
                            <th>Detalles</th>
                            <th>Fecha</th>
                          </tr>
                        </thead>
                        <tbody>
                          {solicitudesServicios.map((sol) => (
                            <tr key={sol.id}>
                              <td className="fw-bold">#{sol.id}</td>
                              <td>
                                <div className="fw-semibold">{sol.nombre}</div>
                                <div className="text-muted small">
                                  {sol.correo}
                                </div>
                              </td>
                              <td>
                                <span className="badge bg-info text-dark px-3 py-2">
                                  {sol.servicio}
                                </span>
                              </td>
                              <td className="fw-medium">{sol.moto}</td>
                              <td className="small">{sol.detalle || '-'}</td>
                              <td className="text-muted small">
                                {formatearFecha(sol.fecha)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div
                    className="alert alert-warning text-center py-4"
                    role="alert"
                  >
                    No hay solicitudes enviadas desde la vista de Servicios en
                    este momento.
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}