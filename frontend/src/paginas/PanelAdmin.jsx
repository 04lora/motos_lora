import { useState, useEffect } from 'react';

const API_URL =
  import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com';

const PERMISOS_POR_ROL = {
  admin: [
    'Ver y analizar ventas e ingresos',
    'Ver y cambiar estado de todos los pedidos',
    'Gestionar usuarios, roles y permisos',
  ],
  empleado: [
    'Consultar pedidos y actualizar estados',
    'Ver solicitudes de servicios',
  ],
  cliente: [
    'Explorar catálogo, carrito y realizar pedidos',
    'Ver el estado de sus propios pedidos',
  ],
};

export default function PanelAdmin({ usuario, setVista, cerrarSesion }) {
  const [seccion, setSeccion] = useState('ventas');

  const [pedidos, setPedidos] = useState([]);
  const [cargandoPedidos, setCargandoPedidos] = useState(true);
  const [busquedaPedido, setBusquedaPedido] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);

  const [mensajeOk, setMensajeOk] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const cargarDatos = async () => {
      setCargandoPedidos(true);
      setCargandoUsuarios(true);

      try {
        const respPedidos = await fetch(`${API_URL}/pedidos/empleado`);
        if (respPedidos.ok) {
          const dataPedidos = await respPedidos.json();
          setPedidos(Array.isArray(dataPedidos) ? dataPedidos : []);
        }
      } catch {
        setErrorMsg('No se pudieron cargar los pedidos desde el servidor.');
      } finally {
        setCargandoPedidos(false);
      }

      try {
        const respUsuarios = await fetch(`${API_URL}/admin/usuarios`);
        if (respUsuarios.ok) {
          const dataUsuarios = await respUsuarios.json();
          setUsuarios(Array.isArray(dataUsuarios) ? dataUsuarios : []);
        }
      } catch {
        setUsuarios([]);
      } finally {
        setCargandoUsuarios(false);
      }
    };

    cargarDatos();
  }, []);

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

  const ventasValidas = pedidos.filter((p) => {
    const estado = (p.estado || '').toLowerCase();
    const pago = (p.estado_pago || '').toLowerCase();
    return (
      estado !== 'cancelado' &&
      pago !== 'rechazada' &&
      pago !== 'cancelada'
    );
  });

  const totalVentas = ventasValidas.reduce(
    (acc, p) => acc + Number(p.total || 0),
    0
  );

  const pedidosFiltrados = pedidos.filter((p) => {
    const texto = busquedaPedido.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      String(p.pedido_id).toLowerCase().includes(texto) ||
      (p.cliente_nombre || '').toLowerCase().includes(texto) ||
      (p.cliente_email || '').toLowerCase().includes(texto) ||
      (p.moto_nombre || '').toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' ||
      (p.estado || 'Pendiente').toLowerCase() === filtroEstado.toLowerCase();

    return coincideTexto && coincideEstado;
  });

  const cambiarEstadoPedido = async (pedidoId, nuevoEstado) => {
    setMensajeOk('');
    setErrorMsg('');
    try {
      const resp = await fetch(`${API_URL}/pedidos/${pedidoId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo actualizar el estado del pedido.');
        return;
      }
      setPedidos((prev) =>
        prev.map((p) =>
          p.pedido_id === pedidoId ? { ...p, estado: nuevoEstado } : p
        )
      );
      setMensajeOk(`Pedido #${pedidoId} actualizado a ${nuevoEstado}.`);
    } catch {
      setErrorMsg('Error de conexión al actualizar el pedido.');
    }
  };

  const cambiarRolUsuario = async (usuarioId, nuevoRol) => {
    setMensajeOk('');
    setErrorMsg('');
    try {
      const resp = await fetch(`${API_URL}/admin/usuarios/${usuarioId}/rol`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rol: nuevoRol }),
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo actualizar el rol del usuario.');
        return;
      }
      setUsuarios((prev) =>
        prev.map((u) =>
          (u.id ?? u.usuario_id) === usuarioId ? { ...u, rol: nuevoRol } : u
        )
      );
      setMensajeOk('Permisos y rol actualizados correctamente.');
    } catch {
      setErrorMsg('Error de conexión al actualizar el rol.');
    }
  };

  const cambiarEstadoUsuario = async (usuarioId, activoActual) => {
    setMensajeOk('');
    setErrorMsg('');
    const nuevoEstado = !activoActual;
    try {
      const resp = await fetch(`${API_URL}/admin/usuarios/${usuarioId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: nuevoEstado }),
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo cambiar el estado del usuario.');
        return;
      }
      setUsuarios((prev) =>
        prev.map((u) =>
          (u.id ?? u.usuario_id) === usuarioId ? { ...u, activo: nuevoEstado } : u
        )
      );
      setMensajeOk('Estado de acceso del usuario actualizado.');
    } catch {
      setErrorMsg('Error de conexión al actualizar el usuario.');
    }
  };

  return (
    <div className="bg-light text-dark min-vh-100">
      <div className="d-flex flex-column flex-lg-row align-items-lg-start min-vh-100">
        <aside
          className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white shadow"
          style={{
            width: '100%',
            maxWidth: '250px',
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflowY: 'auto',
          }}
        >
          <button
            type="button"
            onClick={() => setVista('inicio')}
            className="btn btn-link text-start text-danger fs-4 fw-bold text-decoration-none p-0 mb-3"
          >
            <i className="bi bi-shield-lock"></i> Admin Lora
          </button>

          <hr className="text-secondary" />

          <ul className="nav nav-pills flex-column mb-auto gap-1">
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccion('ventas')}
                className={`nav-link text-white w-100 text-start ${
                  seccion === 'ventas' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-cash-stack me-2"></i> Ventas
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccion('pedidos')}
                className={`nav-link text-white w-100 text-start ${
                  seccion === 'pedidos' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-box-seam me-2"></i> Pedidos
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccion('permisos')}
                className={`nav-link text-white w-100 text-start ${
                  seccion === 'permisos' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-people-gear me-2"></i> Gestión de Permisos
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setVista('inicio')}
                className="nav-link text-white w-100 text-start"
              >
                <i className="bi bi-house-door me-2"></i> Ir a la Tienda
              </button>
            </li>
          </ul>

          <hr className="text-secondary" />

          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-items-center text-light">
              <i className="bi bi-person-check-fill fs-4 me-2 text-warning"></i>
              <strong className="text-truncate">
                {usuario?.nombre || usuario?.correo || 'Administrador'}
              </strong>
            </div>
            {cerrarSesion && (
              <button
                type="button"
                onClick={cerrarSesion}
                className="btn btn-outline-danger btn-sm text-start"
              >
                <i className="bi bi-box-arrow-right me-2"></i> Cerrar Sesión
              </button>
            )}
          </div>
        </aside>

        <main className="flex-grow-1 p-4">
          <div className="container-fluid">
            {mensajeOk && (
              <div className="alert alert-success alert-dismissible fade show">
                {mensajeOk}
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setMensajeOk('')}
                ></button>
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-danger alert-dismissible fade show">
                {errorMsg}
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setErrorMsg('')}
                ></button>
              </div>
            )}

            {/* VENTAS */}
            {seccion === 'ventas' && (
              <>
                <h2 className="fw-bold mb-4">
                  <i className="bi bi-cash-stack text-danger"></i> Ventas
                </h2>

                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm rounded-4 p-3">
                      <div className="text-muted small">Total en Ventas</div>
                      <div className="fs-3 fw-bold text-success">
                        ${formatearPrecio(totalVentas)}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm rounded-4 p-3">
                      <div className="text-muted small">Ventas Confirmadas</div>
                      <div className="fs-3 fw-bold text-dark">
                        {ventasValidas.length}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Pedido</th>
                          <th>Cliente</th>
                          <th>Producto</th>
                          <th>Fecha</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cargandoPedidos ? (
                          <tr>
                            <td colSpan="5" className="text-center py-4">
                              Cargando ventas...
                            </td>
                          </tr>
                        ) : ventasValidas.length > 0 ? (
                          ventasValidas.map((p) => (
                            <tr key={p.pedido_id}>
                              <td className="fw-bold">#{p.pedido_id}</td>
                              <td>{p.cliente_nombre || p.cliente_email}</td>
                              <td>{p.moto_nombre}</td>
                              <td className="text-muted small">
                                {formatearFecha(p.fecha)}
                              </td>
                              <td className="fw-bold text-success">
                                ${formatearPrecio(p.total)}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="5" className="text-center py-4">
                              No hay ventas registradas.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* PEDIDOS */}
            {seccion === 'pedidos' && (
              <>
                <h2 className="fw-bold mb-4">
                  <i className="bi bi-box-seam text-danger"></i> Pedidos
                </h2>

                <div className="card border-0 shadow-sm rounded-4 p-3 mb-3">
                  <div className="row g-2">
                    <div className="col-md-8">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Buscar por Nº pedido, cliente o producto..."
                        value={busquedaPedido}
                        onChange={(e) => setBusquedaPedido(e.target.value)}
                      />
                    </div>
                    <div className="col-md-4">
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
                  </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Nº</th>
                          <th>Cliente</th>
                          <th>Producto</th>
                          <th>Fecha</th>
                          <th>Total</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cargandoPedidos ? (
                          <tr>
                            <td colSpan="6" className="text-center py-4">
                              Cargando pedidos...
                            </td>
                          </tr>
                        ) : pedidosFiltrados.length > 0 ? (
                          pedidosFiltrados.map((p) => (
                            <tr key={p.pedido_id}>
                              <td className="fw-bold">#{p.pedido_id}</td>
                              <td>
                                <div className="fw-semibold">
                                  {p.cliente_nombre || 'Cliente'}
                                </div>
                                <div className="text-muted small">
                                  {p.cliente_email || '-'}
                                </div>
                              </td>
                              <td>{p.moto_nombre}</td>
                              <td className="text-muted small">
                                {formatearFecha(p.fecha)}
                              </td>
                              <td className="fw-bold text-success">
                                ${formatearPrecio(p.total)}
                              </td>
                              <td>
                                <select
                                  className="form-select form-select-sm"
                                  style={{ width: '135px' }}
                                  value={p.estado || 'Pendiente'}
                                  onChange={(e) =>
                                    cambiarEstadoPedido(
                                      p.pedido_id,
                                      e.target.value
                                    )
                                  }
                                >
                                  <option value="Pendiente">Pendiente</option>
                                  <option value="Aprobado">Aprobado</option>
                                  <option value="Entregado">Entregado</option>
                                  <option value="Cancelado">Cancelado</option>
                                </select>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" className="text-center py-4">
                              No se encontraron pedidos.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* GESTIÓN DE PERMISOS */}
            {seccion === 'permisos' && (
              <>
                <h2 className="fw-bold mb-4">
                  <i className="bi bi-people-gear text-danger"></i> Gestión de
                  Permisos
                </h2>

                <div className="row g-3 mb-4">
                  {Object.entries(PERMISOS_POR_ROL).map(([rol, permisos]) => (
                    <div className="col-md-4" key={rol}>
                      <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                        <h6 className="fw-bold text-uppercase text-danger">
                          {rol}
                        </h6>
                        <ul className="small mb-0 ps-3">
                          {permisos.map((item) => (
                            <li key={item} className="mb-1">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Usuario</th>
                          <th>Correo</th>
                          <th>Rol / Permisos</th>
                          <th>Estado</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cargandoUsuarios ? (
                          <tr>
                            <td colSpan="5" className="text-center py-4">
                              Cargando usuarios...
                            </td>
                          </tr>
                        ) : usuarios.length > 0 ? (
                          usuarios.map((u) => {
                            const id = u.id ?? u.usuario_id;
                            const activo = u.activo !== false;
                            return (
                              <tr key={id}>
                                <td className="fw-semibold">
                                  {u.nombre || 'Usuario'}
                                </td>
                                <td>{u.correo || u.email || '-'}</td>
                                <td>
                                  <select
                                    className="form-select form-select-sm"
                                    style={{ width: '140px' }}
                                    value={u.rol || 'cliente'}
                                    onChange={(e) =>
                                      cambiarRolUsuario(id, e.target.value)
                                    }
                                  >
                                    <option value="admin">admin</option>
                                    <option value="empleado">empleado</option>
                                    <option value="cliente">cliente</option>
                                  </select>
                                </td>
                                <td>
                                  <span
                                    className={`badge ${
                                      activo ? 'bg-success' : 'bg-danger'
                                    }`}
                                  >
                                    {activo ? 'Activo' : 'Bloqueado'}
                                  </span>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-dark"
                                    onClick={() =>
                                      cambiarEstadoUsuario(id, activo)
                                    }
                                  >
                                    {activo ? 'Bloquear' : 'Activar'}
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="5" className="text-center py-4">
                              No hay usuarios disponibles.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}