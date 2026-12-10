import { useState, useEffect } from 'react';
import { obtenerUrlImagenMoto } from '../utils/imagenMoto';
import ModalAgregarUsuario from '../componentes/ModalAgregarUsuario';

const FORM_MOTO_VACIO = {
  id: null,
  nombre: '',
  categoria: 'General',
  precio: '',
  stock: 10,
  activo: true,
  descripcion: '',
  imagen: '',
};

export default function PanelAdmin({ usuario, setVista, cerrarSesion }) {
  const [pestanaActiva, setPestanaActiva] = useState('usuarios');
  const [usuarios, setUsuarios] = useState([]);
  const [seleccionRoles, setSeleccionRoles] = useState({});
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);
  const [modalAgregarUsuario, setModalAgregarUsuario] = useState(false);

  const [motos, setMotos] = useState([]);
  const [cargandoMotos, setCargandoMotos] = useState(true);
  const [mostrarModalMoto, setMostrarModalMoto] = useState(false);
  const [formMoto, setFormMoto] = useState(FORM_MOTO_VACIO);

  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [alertaMotoEnUso, setAlertaMotoEnUso] = useState(false);

  const limpiarAlertas = () => {
    setMensajeExito('');
    setMensajeError('');
    setAlertaMotoEnUso(false);
  };

  useEffect(() => {
    const cargarUsuarios = async () => {
      setCargandoUsuarios(true);
      try {
        const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/usuarios/');
        if (!resp.ok) throw new Error();
        const data = await resp.json();
        setUsuarios(data);
        setSeleccionRoles(Object.fromEntries(data.map((u) => [u.id, u.rol])));
      } catch {
        setMensajeError('No se pudieron cargar los usuarios desde el servidor.');
      } finally {
        setCargandoUsuarios(false);
      }
    };

    const cargarMotos = async () => {
      setCargandoMotos(true);
      try {
        const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/motos/');
        if (!resp.ok) throw new Error();
        const data = await resp.json();
        setMotos(data);
      } catch {
        setMensajeError('No se pudieron cargar las motos desde el servidor.');
      } finally {
        setCargandoMotos(false);
      }
    };

    cargarUsuarios();
    cargarMotos();
  }, []);

  const manejarUsuarioCreado = (respuestaBackend) => {
    const nuevoUsuario = respuestaBackend?.usuario || respuestaBackend;
    if (nuevoUsuario && (nuevoUsuario.id || nuevoUsuario.correo)) {
      setUsuarios((prev) => [nuevoUsuario, ...prev]);
      if (nuevoUsuario.id && nuevoUsuario.rol) {
        setSeleccionRoles((prev) => ({
          ...prev,
          [nuevoUsuario.id]: nuevoUsuario.rol,
        }));
      }
    }
    setMensajeExito(
      `¡Usuario ${nuevoUsuario?.nombre || ''} creado correctamente!`
    );
  };

  const manejarGuardarRol = async (e, usr) => {
    e.preventDefault();
    limpiarAlertas();

    const nuevoRol = seleccionRoles[usr.id] || usr.rol;

    try {
      const resp = await fetch(`${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + ""}/usuarios/${usr.id}/rol`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rol: nuevoRol,
          admin_id: usuario?.id || null,
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setMensajeError(data.detail || 'Error al actualizar el rol.');
        setSeleccionRoles((prev) => ({ ...prev, [usr.id]: usr.rol }));
        return;
      }

      setUsuarios((prev) =>
        prev.map((item) => (item.id === usr.id ? data : item))
      );
      setMensajeExito(`¡Rol actualizado exitosamente para ${usr.nombre}!`);
    } catch {
      setMensajeError('Error de conexión con el servidor.');
    }
  };

  const abrirAgregarMoto = () => {
    limpiarAlertas();
    setFormMoto(FORM_MOTO_VACIO);
    setMostrarModalMoto(true);
  };

  const abrirEditarMoto = (moto) => {
    limpiarAlertas();
    setFormMoto({
      id: moto.id,
      nombre: moto.nombre || '',
      categoria: moto.categoria || 'General',
      precio: moto.precio ?? '',
      stock: moto.stock ?? 10,
      activo: moto.activo ?? true,
      descripcion: moto.descripcion || '',
      imagen: moto.imagen || '',
    });
    setMostrarModalMoto(true);
  };

  const cerrarModalMoto = () => {
    setMostrarModalMoto(false);
    setFormMoto(FORM_MOTO_VACIO);
  };

  const manejarGuardarMoto = async (e) => {
    e.preventDefault();
    limpiarAlertas();

    if (!formMoto.nombre.trim() || Number(formMoto.precio) <= 0) {
      setMensajeError('Por favor completa el nombre y un precio válido.');
      return;
    }

    if (Number(formMoto.stock) < 0) {
      setMensajeError('El stock no puede ser negativo.');
      return;
    }

    const esEdicion = Boolean(formMoto.id);
    const url = esEdicion
      ? `${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + ""}/motos/${formMoto.id}`
      : (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/motos/';
    const metodo = esEdicion ? 'PUT' : 'POST';

    try {
      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formMoto.nombre.trim(),
          categoria: formMoto.categoria.trim() || 'General',
          precio: Number(formMoto.precio),
          stock: Number(formMoto.stock ?? 0),
          activo: Boolean(formMoto.activo),
          descripcion: formMoto.descripcion.trim(),
          imagen: formMoto.imagen.trim(),
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setMensajeError(data.detail || 'Error al guardar la motocicleta.');
        return;
      }

      if (esEdicion) {
        setMotos((prev) =>
          prev.map((m) => (m.id === data.id ? data : m))
        );
        setMensajeExito('Motocicleta actualizada correctamente.');
      } else {
        setMotos((prev) => [data, ...prev]);
        setMensajeExito('Motocicleta agregada al inventario.');
      }

      cerrarModalMoto();
    } catch {
      setMensajeError('Error de conexión con el servidor.');
    }
  };

  const manejarEliminarMoto = async (moto) => {
    limpiarAlertas();
    const confirmar = window.confirm('¿Estás seguro de eliminar esta moto?');
    if (!confirmar) return;

    try {
      const resp = await fetch(`${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + ""}/motos/${moto.id}`, {
        method: 'DELETE',
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        if (data.detail === 'moto_en_uso') {
          setAlertaMotoEnUso(true);
        } else {
          setMensajeError(data.detail || 'No se pudo eliminar la moto.');
        }
        return;
      }

      setMotos((prev) => prev.filter((item) => item.id !== moto.id));
      setMensajeExito('Motocicleta eliminada correctamente del inventario.');
    } catch {
      setMensajeError('Error de conexión con el servidor.');
    }
  };

  const formatearPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-CO');

  const badgeRol = (rol) => {
    const limpio = (rol || '').toLowerCase();
    if (limpio === 'administrador' || limpio === 'admin') return 'badge bg-danger';
    if (limpio === 'empleado') return 'badge bg-warning text-dark';
    return 'badge bg-info text-dark';
  };

  const badgeStock = (stock) => {
    const cantidad = Number(stock ?? 0);
    if (cantidad === 0) return 'badge bg-danger';
    if (cantidad <= 3) return 'badge bg-warning text-dark';
    return 'badge bg-success';
  };

  return (
    <div className="bg-dark text-light min-vh-100">
      <div className="d-flex flex-column flex-lg-row align-items-lg-start min-vh-100">
        {/* SIDEBAR */}
        <aside
          className="d-flex flex-column flex-shrink-0 p-3 bg-black border-end border-secondary shadow"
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

          <ul className="nav nav-pills flex-column mb-auto">
            <li className="nav-item mb-1">
              <button
                type="button"
                className="nav-link text-light w-100 text-start"
                onClick={() => setVista('inicio')}
              >
                <i className="bi bi-house-door me-2"></i> Inicio Web
              </button>
            </li>
            <li className="nav-item mb-1">
              <button
                type="button"
                className={`nav-link w-100 text-start ${
                  pestanaActiva === 'usuarios' ? 'active bg-danger text-white' : 'text-light'
                }`}
                onClick={() => {
                  limpiarAlertas();
                  setPestanaActiva('usuarios');
                }}
              >
                <i className="bi bi-people-fill me-2"></i> Usuarios y Roles
              </button>
            </li>
            <li className="nav-item mb-1">
              <button
                type="button"
                className={`nav-link w-100 text-start ${
                  pestanaActiva === 'productos' ? 'active bg-danger text-white' : 'text-light'
                }`}
                onClick={() => {
                  limpiarAlertas();
                  setPestanaActiva('productos');
                }}
              >
                <i className="bi bi-box-seam me-2"></i> Gestión de Motos
              </button>
            </li>
          </ul>

          <hr className="text-secondary" />

          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-items-center text-light">
              <i className="bi bi-person-circle fs-4 me-2"></i>
              <strong className="text-truncate">
                {usuario?.nombre || usuario?.correo || 'Administrador'}
              </strong>
            </div>
            {cerrarSesion && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm text-start"
                onClick={cerrarSesion}
              >
                <i className="bi bi-box-arrow-right me-2"></i>Cerrar Sesión
              </button>
            )}
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <section className="flex-grow-1 p-4">
          <div className="container-fluid">
            {mensajeExito && (
              <div className="alert alert-success alert-dismissible fade show" role="alert">
                {mensajeExito}
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setMensajeExito('')}
                ></button>
              </div>
            )}

            {mensajeError && (
              <div className="alert alert-danger alert-dismissible fade show" role="alert">
                {mensajeError}
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setMensajeError('')}
                ></button>
              </div>
            )}

            {alertaMotoEnUso && (
              <div className="alert alert-warning alert-dismissible fade show" role="alert">
                <strong>No se puede eliminar:</strong> Esta motocicleta hace parte de un pedido activo (Pendiente o Aprobado). Debes cambiar el estado del pedido a &apos;Entregado&apos; o &apos;Cancelado&apos; primero.
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setAlertaMotoEnUso(false)}
                ></button>
              </div>
            )}

            {/* PESTAÑA 1: GESTIÓN DE USUARIOS */}
            {pestanaActiva === 'usuarios' && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="fw-bold text-white mb-0">
                    Gestión de Usuarios y Roles
                  </h2>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      limpiarAlertas();
                      setModalAgregarUsuario(true);
                    }}
                  >
                    <i className="bi bi-person-plus-fill me-1"></i> Agregar Usuario
                  </button>
                </div>

                <div
                  className="card text-light shadow border border-secondary p-3 rounded-4"
                  style={{ backgroundColor: '#1e2229' }}
                >
                  {cargandoUsuarios ? (
                    <p className="text-center py-3 mb-0">Cargando usuarios...</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-dark table-hover align-middle mb-0">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Email</th>
                            <th>Rol Actual</th>
                            <th>Cambiar Rol</th>
                          </tr>
                        </thead>
                        <tbody>
                          {usuarios.map((usr) => (
                            <tr key={usr.id}>
                              <td>{usr.id}</td>
                              <td className="fw-bold">{usr.nombre}</td>
                              <td>{usr.correo}</td>
                              <td>
                                <span className={badgeRol(usr.rol)}>
                                  {(usr.rol || '').toUpperCase()}
                                </span>
                              </td>
                              <td>
                                <form
                                  onSubmit={(e) => manejarGuardarRol(e, usr)}
                                  className="d-flex align-items-center gap-2"
                                >
                                  <select
                                    value={seleccionRoles[usr.id] || usr.rol}
                                    onChange={(e) =>
                                      setSeleccionRoles({
                                        ...seleccionRoles,
                                        [usr.id]: e.target.value,
                                      })
                                    }
                                    className="form-select form-select-sm bg-dark text-light border-secondary"
                                  >
                                    <option value="cliente">Cliente</option>
                                    <option value="empleado">Empleado</option>
                                    <option value="administrador">Administrador</option>
                                  </select>

                                  <button
                                    type="submit"
                                    className="btn btn-sm btn-outline-light"
                                    title="Guardar cambios"
                                  >
                                    <i className="bi bi-check-lg"></i>
                                  </button>
                                </form>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PESTAÑA 2: GESTIÓN DE PRODUCTOS / MOTOS */}
            {pestanaActiva === 'productos' && (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="fw-bold text-white mb-0">
                    Catálogo de Motos (Inventario)
                  </h2>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={abrirAgregarMoto}
                  >
                    <i className="bi bi-plus-lg"></i> Agregar Nueva Moto
                  </button>
                </div>

                <div
                  className="card text-light shadow border border-secondary p-3 rounded-4"
                  style={{ backgroundColor: '#1e2229' }}
                >
                  {cargandoMotos ? (
                    <p className="text-center py-3 mb-0">Cargando motos...</p>
                  ) : motos.length > 0 ? (
                    <div className="table-responsive">
                      <table className="table table-dark table-hover align-middle mb-0">
                        <thead>
                          <tr>
                            <th>Foto</th>
                            <th>Modelo / Nombre</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th>Stock</th>
                            <th>Estado</th>
                            <th>Descripción</th>
                            <th>Acciones</th>
                          </tr>
                        </thead>
                        <tbody>
                          {motos.map((prod) => {
                            const urlFoto = obtenerUrlImagenMoto(prod.imagen);
                            return (
                              <tr key={prod.id}>
                                <td>
                                  {urlFoto ? (
                                    <img
                                      src={urlFoto}
                                      alt="Moto"
                                      style={{
                                        width: '60px',
                                        height: '45px',
                                        objectFit: 'cover',
                                        borderRadius: '6px',
                                      }}
                                      className="shadow-sm"
                                    />
                                  ) : (
                                    <span className="badge bg-dark text-secondary">
                                      Sin foto
                                    </span>
                                  )}
                                </td>
                                <td className="fw-bold text-warning">
                                  {prod.nombre}
                                </td>
                                <td>
                                  <span className="badge bg-secondary">
                                    {prod.categoria || 'General'}
                                  </span>
                                </td>
                                <td>${formatearPrecio(prod.precio)}</td>
                                <td>
                                  <span className={badgeStock(prod.stock)}>
                                    {prod.stock ?? 0} und.
                                  </span>
                                </td>
                                <td>
                                  {prod.activo !== false ? (
                                    <span className="badge bg-success">Activa</span>
                                  ) : (
                                    <span className="badge bg-secondary">Inactiva</span>
                                  )}
                                </td>
                                <td>
                                  <small className="text-light">
                                    {(prod.descripcion || '').slice(0, 50)}
                                    {(prod.descripcion || '').length > 50
                                      ? '...'
                                      : ''}
                                  </small>
                                </td>
                                <td>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-warning me-1"
                                    title="Editar"
                                    onClick={() => abrirEditarMoto(prod)}
                                  >
                                    <i className="bi bi-pencil"></i>
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    title="Eliminar"
                                    onClick={() => manejarEliminarMoto(prod)}
                                  >
                                    <i className="bi bi-trash"></i>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-light mb-0">
                        No hay motocicletas registradas en la base de datos.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* MODAL AGREGAR USUARIO */}
      <ModalAgregarUsuario
        abierto={modalAgregarUsuario}
        onCerrar={() => setModalAgregarUsuario(false)}
        onUsuarioCreado={manejarUsuarioCreado}
      />

      {/* MODAL AGREGAR / EDITAR MOTOCICLETA */}
      {mostrarModalMoto && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.72)' }}
          onClick={cerrarModalMoto}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="modal-content text-light border border-secondary rounded-4 shadow-lg overflow-hidden"
              style={{ backgroundColor: '#1e2229', color: '#f8f9fa' }}
            >
              <div
                className="modal-header border-secondary"
                style={{ backgroundColor: '#1e2229', color: '#f8f9fa' }}
              >
                <h5 className="modal-title fw-bold text-warning">
                  {formMoto.id
                    ? 'Editar Motocicleta'
                    : 'Agregar Nueva Motocicleta'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={cerrarModalMoto}
                ></button>
              </div>

              <form
                onSubmit={manejarGuardarMoto}
                style={{ backgroundColor: '#1e2229', color: '#f8f9fa' }}
              >
                <div
                  className="modal-body"
                  style={{ backgroundColor: '#1e2229', color: '#f8f9fa' }}
                >
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Nombre / Modelo de la Moto
                      </label>
                      <input
                        type="text"
                        className="form-control bg-dark text-light border-secondary"
                        value={formMoto.nombre}
                        onChange={(e) =>
                          setFormMoto({ ...formMoto, nombre: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Categoría
                      </label>
                      <input
                        type="text"
                        list="categorias-motos"
                        className="form-control bg-dark text-light border-secondary"
                        value={formMoto.categoria}
                        onChange={(e) =>
                          setFormMoto({ ...formMoto, categoria: e.target.value })
                        }
                        placeholder="Ej: Deportiva, Enduro, Scooter, Urbana"
                      />
                      <datalist id="categorias-motos">
                        <option value="General" />
                        <option value="Deportiva" />
                        <option value="Enduro" />
                        <option value="Naked" />
                        <option value="Scooter" />
                        <option value="Urbana" />
                        <option value="Touring" />
                      </datalist>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-semibold">
                        Precio ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control bg-dark text-light border-secondary"
                        value={formMoto.precio}
                        onChange={(e) =>
                          setFormMoto({ ...formMoto, precio: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-semibold">
                        Stock disponible
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="form-control bg-dark text-light border-secondary"
                        value={formMoto.stock}
                        onChange={(e) =>
                          setFormMoto({ ...formMoto, stock: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="col-md-4 d-flex align-items-end">
                      <div className="form-check form-switch mb-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="switchMotoActiva"
                          checked={Boolean(formMoto.activo)}
                          onChange={(e) =>
                            setFormMoto({
                              ...formMoto,
                              activo: e.target.checked,
                            })
                          }
                        />
                        <label
                          className="form-check-label fw-semibold"
                          htmlFor="switchMotoActiva"
                        >
                          Visible en catálogo
                        </label>
                      </div>
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        Nombre o ruta de la imagen (ej: xt660r.png)
                      </label>
                      <input
                        type="text"
                        className="form-control bg-dark text-light border-secondary"
                        value={formMoto.imagen}
                        onChange={(e) =>
                          setFormMoto({ ...formMoto, imagen: e.target.value })
                        }
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        Descripción
                      </label>
                      <textarea
                        rows="3"
                        className="form-control bg-dark text-light border-secondary"
                        value={formMoto.descripcion}
                        onChange={(e) =>
                          setFormMoto({
                            ...formMoto,
                            descripcion: e.target.value,
                          })
                        }
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div
                  className="modal-footer border-secondary"
                  style={{ backgroundColor: '#1e2229', color: '#f8f9fa' }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={cerrarModalMoto}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-danger btn-sm">
                    {formMoto.id ? 'Guardar Cambios' : 'Guardar Moto'}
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