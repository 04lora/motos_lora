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

const LIMITES_USUARIO = {
  nombres: 30,
  apellidos: 30,
  numeroDocumento: 12,
  telefono: 15,
  ciudad: 30,
  correo: 40,
  contrasena: 50,
};

const FORM_NUEVO_USUARIO = {
  nombres: '',
  apellidos: '',
  tipoDocumento: 'CC',
  numeroDocumento: '',
  telefono: '',
  ciudad: 'Medellín',
  correo: '',
  contrasena: '',
  rol: 'cliente',
  activo: true,
};

function validarCampoNuevoUsuario(campo, valor) {
  const texto = typeof valor === 'string' ? valor.trim() : valor;

  switch (campo) {
    case 'nombres':
      if (!texto) return 'Los nombres son obligatorios.';
      if (texto.length < 2) return 'Mínimo 2 caracteres.';
      if (texto.length > LIMITES_USUARIO.nombres) {
        return `Máximo ${LIMITES_USUARIO.nombres} caracteres.`;
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(texto)) {
        return 'Solo se permiten letras y espacios.';
      }
      return '';

    case 'apellidos':
      if (!texto) return 'Los apellidos son obligatorios.';
      if (texto.length < 2) return 'Mínimo 2 caracteres.';
      if (texto.length > LIMITES_USUARIO.apellidos) {
        return `Máximo ${LIMITES_USUARIO.apellidos} caracteres.`;
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(texto)) {
        return 'Solo se permiten letras y espacios.';
      }
      return '';

    case 'numeroDocumento':
      if (!texto) return 'El documento es obligatorio.';
      if (texto.length > LIMITES_USUARIO.numeroDocumento) {
        return `Máximo ${LIMITES_USUARIO.numeroDocumento} caracteres.`;
      }
      if (!/^\d{6,12}$/.test(texto)) {
        return 'Debe contener entre 6 y 12 números.';
      }
      return '';

    case 'telefono':
      if (!texto) return 'El teléfono es obligatorio.';
      if (texto.length > LIMITES_USUARIO.telefono) {
        return `Máximo ${LIMITES_USUARIO.telefono} caracteres.`;
      }
      if (!/^\d{7,15}$/.test(texto)) {
        return 'Debe contener entre 7 y 15 números.';
      }
      return '';

    case 'ciudad':
      if (!texto) return 'La ciudad es obligatoria.';
      if (texto.length < 2) return 'Ingresa una ciudad válida.';
      if (texto.length > LIMITES_USUARIO.ciudad) {
        return `Máximo ${LIMITES_USUARIO.ciudad} caracteres.`;
      }
      return '';

    case 'correo':
      if (!texto) return 'El correo es obligatorio.';
      if (texto.length > LIMITES_USUARIO.correo) {
        return `Máximo ${LIMITES_USUARIO.correo} caracteres.`;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
        return 'Formato de correo inválido (ej: usuario@dominio.com).';
      }
      return '';

    case 'contrasena':
      if (!valor) return 'La contraseña es obligatoria.';
      if (valor.length < 6) return 'Debe tener al menos 6 caracteres.';
      if (valor.length > LIMITES_USUARIO.contrasena) {
        return `Máximo ${LIMITES_USUARIO.contrasena} caracteres.`;
      }
      return '';

    default:
      return '';
  }
}

function ContadorCampoModal({ actual, maximo }) {
  if (!maximo) return null;
  const longitud = String(actual || '').length;
  const alLimite = longitud >= maximo;

  return (
    <div className="d-flex justify-content-end mt-1">
      <small
        className={alLimite ? 'text-danger fw-semibold' : 'text-muted'}
        style={{ fontSize: '0.75rem' }}
      >
        {longitud}/{maximo}
      </small>
    </div>
  );
}

export default function PanelAdmin({ usuario, setVista, cerrarSesion }) {
  const [seccion, setSeccion] = useState('ventas');

  const [pedidos, setPedidos] = useState([]);
  const [cargandoPedidos, setCargandoPedidos] = useState(true);
  const [busquedaPedido, setBusquedaPedido] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);

  const [mostrarModalUsuario, setMostrarModalUsuario] = useState(false);
  const [nuevoUsuario, setNuevoUsuario] = useState(FORM_NUEVO_USUARIO);
  const [erroresUsuario, setErroresUsuario] = useState({});
  const [tocadosUsuario, setTocadosUsuario] = useState({});
  const [guardandoUsuario, setGuardandoUsuario] = useState(false);
  const [errorModalUsuario, setErrorModalUsuario] = useState('');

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

  const abrirModalUsuario = () => {
    setNuevoUsuario(FORM_NUEVO_USUARIO);
    setErroresUsuario({});
    setTocadosUsuario({});
    setErrorModalUsuario('');
    setMostrarModalUsuario(true);
  };

  const cerrarModalUsuario = () => {
    if (guardandoUsuario) return;
    setMostrarModalUsuario(false);
    setErrorModalUsuario('');
  };

  const actualizarCampoModal = (campo, valor) => {
    const limite = LIMITES_USUARIO[campo];
    const valorAcotado =
      typeof valor === 'string' && limite ? valor.slice(0, limite) : valor;

    setNuevoUsuario((prev) => ({ ...prev, [campo]: valorAcotado }));
    setTocadosUsuario((prev) => ({ ...prev, [campo]: true }));

    const msgError = validarCampoNuevoUsuario(campo, valorAcotado);
    setErroresUsuario((prev) => ({ ...prev, [campo]: msgError }));
    if (errorModalUsuario) setErrorModalUsuario('');
  };

  const marcarTocadoModal = (campo) => {
    setTocadosUsuario((prev) => ({ ...prev, [campo]: true }));
    const msgError = validarCampoNuevoUsuario(campo, nuevoUsuario[campo]);
    setErroresUsuario((prev) => ({ ...prev, [campo]: msgError }));
  };

  const claseInputModal = (campo) => {
    if (!tocadosUsuario[campo]) return 'form-control';
    return erroresUsuario[campo]
      ? 'form-control is-invalid'
      : 'form-control is-valid';
  };

  const manejarCrearUsuario = async (e) => {
    e.preventDefault();
    setErrorModalUsuario('');
    setMensajeOk('');

    const camposAValidar = [
      'nombres',
      'apellidos',
      'numeroDocumento',
      'telefono',
      'ciudad',
      'correo',
      'contrasena',
    ];

    const nuevosTocados = {};
    const nuevosErrores = {};
    let hayErrores = false;

    camposAValidar.forEach((campo) => {
      nuevosTocados[campo] = true;
      const err = validarCampoNuevoUsuario(campo, nuevoUsuario[campo]);
      nuevosErrores[campo] = err;
      if (err) hayErrores = true;
    });

    setTocadosUsuario((prev) => ({ ...prev, ...nuevosTocados }));
    setErroresUsuario(nuevosErrores);

    if (hayErrores) {
      setErrorModalUsuario('Por favor corrige los campos marcados en rojo.');
      return;
    }

    setGuardandoUsuario(true);
    try {
      const nombresLimpios = nuevoUsuario.nombres
        .trim()
        .slice(0, LIMITES_USUARIO.nombres);
      const apellidosLimpios = nuevoUsuario.apellidos
        .trim()
        .slice(0, LIMITES_USUARIO.apellidos);
      const nombreCompleto = `${nombresLimpios} ${apellidosLimpios}`
        .trim()
        .slice(0, 150);

      const payload = {
        nombres: nombresLimpios,
        apellidos: apellidosLimpios,
        nombre: nombreCompleto,
        tipoDocumento: nuevoUsuario.tipoDocumento,
        tipo_documento: nuevoUsuario.tipoDocumento,
        numeroDocumento: nuevoUsuario.numeroDocumento
          .trim()
          .slice(0, LIMITES_USUARIO.numeroDocumento),
        numero_documento: nuevoUsuario.numeroDocumento
          .trim()
          .slice(0, LIMITES_USUARIO.numeroDocumento),
        telefono: nuevoUsuario.telefono
          .trim()
          .slice(0, LIMITES_USUARIO.telefono),
        ciudad: nuevoUsuario.ciudad.trim().slice(0, LIMITES_USUARIO.ciudad),
        correo: nuevoUsuario.correo
          .trim()
          .toLowerCase()
          .slice(0, LIMITES_USUARIO.correo),
        contrasena: nuevoUsuario.contrasena.slice(0, LIMITES_USUARIO.contrasena),
        password: nuevoUsuario.contrasena.slice(0, LIMITES_USUARIO.contrasena),
        rol: nuevoUsuario.rol,
        activo: nuevoUsuario.activo,
      };

      let resp = await fetch(`${API_URL}/admin/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (resp.status === 404 || resp.status === 405) {
        resp = await fetch(`${API_URL}/auth/registro`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorModalUsuario(
          typeof data.detail === 'string'
            ? data.detail
            : Array.isArray(data.detail)
              ? data.detail.map((d) => d.msg).join(', ')
              : 'No se pudo crear el usuario.'
        );
        return;
      }

      const creado = data.usuario || data;
      setUsuarios((prev) => [
        {
          id: creado.id ?? creado.usuario_id ?? Date.now(),
          nombre: creado.nombre || nombreCompleto,
          correo: creado.correo || payload.correo,
          rol: creado.rol || payload.rol,
          activo: creado.activo !== undefined ? creado.activo : payload.activo,
        },
        ...prev,
      ]);

      setMostrarModalUsuario(false);
      setNuevoUsuario(FORM_NUEVO_USUARIO);
      setTocadosUsuario({});
      setErroresUsuario({});
      setMensajeOk(`Usuario "${nombreCompleto}" creado correctamente.`);
    } catch {
      setErrorModalUsuario('Error de conexión con el servidor.');
    } finally {
      setGuardandoUsuario(false);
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
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                  <h2 className="fw-bold mb-0">
                    <i className="bi bi-people-gear text-danger"></i> Gestión de
                    Permisos
                  </h2>
                  <button
                    type="button"
                    className="btn btn-danger fw-semibold"
                    onClick={abrirModalUsuario}
                  >
                    <i className="bi bi-person-plus-fill me-2"></i>
                    Agregar usuario
                  </button>
                </div>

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

      {/* MODAL AGREGAR USUARIO */}
      {mostrarModalUsuario && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header bg-dark text-white px-4 py-3">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-person-plus-fill text-danger me-2"></i>
                  Agregar usuario
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={cerrarModalUsuario}
                ></button>
              </div>

              <form onSubmit={manejarCrearUsuario} noValidate>
                <div className="modal-body p-4">
                  {errorModalUsuario && (
                    <div className="alert alert-danger py-2" role="alert">
                      {errorModalUsuario}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Nombres</label>
                      <input
                        type="text"
                        className={claseInputModal('nombres')}
                        value={nuevoUsuario.nombres}
                        maxLength={LIMITES_USUARIO.nombres}
                        onChange={(e) =>
                          actualizarCampoModal('nombres', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('nombres')}
                        placeholder="Nombres del usuario"
                      />
                      <ContadorCampoModal
                        actual={nuevoUsuario.nombres}
                        maximo={LIMITES_USUARIO.nombres}
                      />
                      {tocadosUsuario.nombres && erroresUsuario.nombres && (
                        <div className="invalid-feedback d-block">
                          {erroresUsuario.nombres}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Apellidos</label>
                      <input
                        type="text"
                        className={claseInputModal('apellidos')}
                        value={nuevoUsuario.apellidos}
                        maxLength={LIMITES_USUARIO.apellidos}
                        onChange={(e) =>
                          actualizarCampoModal('apellidos', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('apellidos')}
                        placeholder="Apellidos del usuario"
                      />
                      <ContadorCampoModal
                        actual={nuevoUsuario.apellidos}
                        maximo={LIMITES_USUARIO.apellidos}
                      />
                      {tocadosUsuario.apellidos &&
                        erroresUsuario.apellidos && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.apellidos}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Tipo de documento
                      </label>
                      <select
                        className="form-select"
                        value={nuevoUsuario.tipoDocumento}
                        onChange={(e) =>
                          actualizarCampoModal('tipoDocumento', e.target.value)
                        }
                      >
                        <option value="CC">Cédula de Ciudadanía (CC)</option>
                        <option value="TI">Tarjeta de Identidad (TI)</option>
                        <option value="CE">Cédula de Extranjería (CE)</option>
                        <option value="PAS">Pasaporte</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Número de documento
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        className={claseInputModal('numeroDocumento')}
                        value={nuevoUsuario.numeroDocumento}
                        maxLength={LIMITES_USUARIO.numeroDocumento}
                        onChange={(e) =>
                          actualizarCampoModal(
                            'numeroDocumento',
                            e.target.value.replace(/\D/g, '')
                          )
                        }
                        onBlur={() => marcarTocadoModal('numeroDocumento')}
                        placeholder="Ej: 1020304050"
                      />
                      <ContadorCampoModal
                        actual={nuevoUsuario.numeroDocumento}
                        maximo={LIMITES_USUARIO.numeroDocumento}
                      />
                      {tocadosUsuario.numeroDocumento &&
                        erroresUsuario.numeroDocumento && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.numeroDocumento}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Teléfono</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        className={claseInputModal('telefono')}
                        value={nuevoUsuario.telefono}
                        maxLength={LIMITES_USUARIO.telefono}
                        onChange={(e) =>
                          actualizarCampoModal(
                            'telefono',
                            e.target.value.replace(/\D/g, '')
                          )
                        }
                        onBlur={() => marcarTocadoModal('telefono')}
                        placeholder="Ej: 3001234567"
                      />
                      <ContadorCampoModal
                        actual={nuevoUsuario.telefono}
                        maximo={LIMITES_USUARIO.telefono}
                      />
                      {tocadosUsuario.telefono &&
                        erroresUsuario.telefono && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.telefono}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Ciudad</label>
                      <input
                        type="text"
                        className={claseInputModal('ciudad')}
                        value={nuevoUsuario.ciudad}
                        maxLength={LIMITES_USUARIO.ciudad}
                        onChange={(e) =>
                          actualizarCampoModal('ciudad', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('ciudad')}
                        placeholder="Medellín"
                      />
                      <ContadorCampoModal
                        actual={nuevoUsuario.ciudad}
                        maximo={LIMITES_USUARIO.ciudad}
                      />
                      {tocadosUsuario.ciudad && erroresUsuario.ciudad && (
                        <div className="invalid-feedback d-block">
                          {erroresUsuario.ciudad}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Correo electrónico
                      </label>
                      <input
                        type="email"
                        className={claseInputModal('correo')}
                        value={nuevoUsuario.correo}
                        maxLength={LIMITES_USUARIO.correo}
                        onChange={(e) =>
                          actualizarCampoModal('correo', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('correo')}
                        placeholder="correo@ejemplo.com"
                      />
                      <ContadorCampoModal
                        actual={nuevoUsuario.correo}
                        maximo={LIMITES_USUARIO.correo}
                      />
                      {tocadosUsuario.correo && erroresUsuario.correo && (
                        <div className="invalid-feedback d-block">
                          {erroresUsuario.correo}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Contraseña
                      </label>
                      <input
                        type="password"
                        className={claseInputModal('contrasena')}
                        value={nuevoUsuario.contrasena}
                        maxLength={LIMITES_USUARIO.contrasena}
                        onChange={(e) =>
                          actualizarCampoModal('contrasena', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('contrasena')}
                        placeholder="Mínimo 6 caracteres"
                      />
                      <ContadorCampoModal
                        actual={nuevoUsuario.contrasena}
                        maximo={LIMITES_USUARIO.contrasena}
                      />
                      {tocadosUsuario.contrasena &&
                        erroresUsuario.contrasena && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.contrasena}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Rol</label>
                      <select
                        className="form-select"
                        value={nuevoUsuario.rol}
                        onChange={(e) =>
                          actualizarCampoModal('rol', e.target.value)
                        }
                      >
                        <option value="cliente">cliente</option>
                        <option value="empleado">empleado</option>
                        <option value="admin">admin</option>
                      </select>
                    </div>

                    <div className="col-md-6 d-flex align-items-end">
                      <div className="form-check mb-2">
                        <input
                          id="nuevo-usuario-activo"
                          type="checkbox"
                          className="form-check-input"
                          checked={nuevoUsuario.activo}
                          onChange={(e) =>
                            actualizarCampoModal('activo', e.target.checked)
                          }
                        />
                        <label
                          htmlFor="nuevo-usuario-activo"
                          className="form-check-label fw-semibold"
                        >
                          Usuario activo
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={cerrarModalUsuario}
                    disabled={guardandoUsuario}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger fw-semibold"
                    disabled={guardandoUsuario}
                  >
                    {guardandoUsuario ? 'Guardando...' : 'Guardar usuario'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}