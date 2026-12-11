import { useState, useEffect } from 'react';

const LIMITES = {
  nombre: 30,
  correo: 40,
  motoInteres: 40,
  nota: 800,
};

export default function Servicios({ usuario, setVista }) {
  const [servicios, setServicios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [servicioDetalle, setServicioDetalle] = useState(null);
  const [servicioSolicitar, setServicioSolicitar] = useState(null);

  const [nombre, setNombre] = useState(() =>
    (usuario?.nombre || '').slice(0, LIMITES.nombre)
  );
  const [correo, setCorreo] = useState(() =>
    (usuario?.correo || '').slice(0, LIMITES.correo)
  );
  const [motoInteres, setMotoInteres] = useState('');
  const [nota, setNota] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  useEffect(() => {
    let activo = true;

    fetch(
      (import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com') +
        '/servicios/'
    )
      .then((resp) => {
        if (!resp.ok) throw new Error();
        return resp.json();
      })
      .then((data) => {
        if (activo) {
          setServicios(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (activo) {
          setErrorMsg('No se pudieron cargar los servicios disponibles.');
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const formatearPrecio = (valor) => {
    const num = Number(valor || 0);
    return num > 0 ? `$${num.toLocaleString('es-CO')}` : 'Sin costo / Cotizable';
  };

  const abrirSolicitud = (servicio) => {
    setServicioSolicitar(servicio);
    setMensajeExito('');
    if (usuario?.nombre) {
      setNombre(String(usuario.nombre).slice(0, LIMITES.nombre));
    }
    if (usuario?.correo) {
      setCorreo(String(usuario.correo).slice(0, LIMITES.correo));
    }
    setNota(
      `Solicitud de servicio: ${servicio.nombre}. `.slice(0, LIMITES.nota)
    );
  };

  const enviarSolicitud = async (e) => {
    e.preventDefault();
    if (!servicioSolicitar) return;

    setEnviando(true);
    setErrorMsg('');
    setMensajeExito('');

    try {
      const resp = await fetch(
        (import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com') +
          '/contacto/',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: nombre.trim(),
            correo: correo.trim(),
            moto: (motoInteres.trim() || servicioSolicitar.nombre).slice(
              0,
              LIMITES.motoInteres
            ),
            mensaje: `[Servicio: ${servicioSolicitar.nombre}] ${nota.trim()}`.slice(
              0,
              1000
            ),
          }),
        }
      );

      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.detail || 'No se pudo registrar la solicitud.');
      }

      setMensajeExito(
        `Tu solicitud para "${servicioSolicitar.nombre}" fue enviada. Nuestro equipo te contactará pronto.`
      );
      setServicioSolicitar(null);
      setMotoInteres('');
      setNota('');
    } catch (err) {
      setErrorMsg(err.message || 'Error de conexión al enviar la solicitud.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="bg-white text-dark min-vh-100">
      <div className="container text-center py-5">
        <h1 className="fw-bold display-4 text-dark">Nuestros Servicios</h1>
        <p className="text-muted">
          Mantenimiento preventivo, peritaje técnico y asesoría especializada
          para tu motocicleta.
        </p>
      </div>

      <div className="container pb-5">
        {errorMsg && (
          <div className="alert alert-danger" role="alert">
            {errorMsg}
          </div>
        )}

        {mensajeExito && (
          <div className="alert alert-success" role="alert">
            {mensajeExito}
          </div>
        )}

        {cargando ? (
          <div className="text-center py-5 text-muted">
            Cargando servicios disponibles...
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-3 g-4">
            {servicios.map((servicio) => {
              const disponible = servicio.disponible !== false;
              return (
                <div className="col" key={servicio.id}>
                  <div className="card bg-light text-dark h-100 shadow-sm border-0 rounded-4 p-4 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="badge text-bg-danger">Servicio Oficial</span>
                      <span
                        className={`badge ${
                          disponible ? 'text-bg-success' : 'text-bg-secondary'
                        }`}
                      >
                        {disponible ? 'Disponible' : 'No disponible'}
                      </span>
                    </div>

                    <h3 className="fw-bold fs-4 text-dark mb-2">
                      {servicio.nombre}
                    </h3>
                    <p className="text-secondary small flex-grow-1">
                      {servicio.descripcion}
                    </p>

                    {servicio.caracteristicas && (
                      <div className="bg-white rounded-3 p-3 border mb-3 small">
                        <strong className="d-block text-dark mb-1">
                          Incluye:
                        </strong>
                        <span className="text-secondary">
                          {servicio.caracteristicas}
                        </span>
                      </div>
                    )}

                    <div className="pt-3 border-top">
                      <div className="fs-4 fw-bold text-danger mb-3">
                        {formatearPrecio(servicio.precio)}
                      </div>

                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-outline-dark btn-sm flex-fill"
                          onClick={() => setServicioDetalle(servicio)}
                        >
                          Ver condiciones
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm flex-fill fw-bold"
                          disabled={!disponible}
                          onClick={() => abrirSolicitud(servicio)}
                        >
                          Solicitar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {servicioDetalle && (
          <div
            className="modal d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4 border-0 shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold text-danger">
                    {servicioDetalle.nombre}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setServicioDetalle(null)}
                  ></button>
                </div>
                <div className="modal-body">
                  <p className="text-secondary">{servicioDetalle.descripcion}</p>
                  {servicioDetalle.caracteristicas && (
                    <p className="small">
                      <strong>Características:</strong>{' '}
                      {servicioDetalle.caracteristicas}
                    </p>
                  )}
                  {servicioDetalle.condiciones && (
                    <p className="small">
                      <strong>Condiciones:</strong>{' '}
                      {servicioDetalle.condiciones}
                    </p>
                  )}
                  <div className="fw-bold fs-5 text-danger mt-3">
                    Tarifa: {formatearPrecio(servicioDetalle.precio)}
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setServicioDetalle(null)}
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm fw-bold"
                    onClick={() => {
                      const elegido = servicioDetalle;
                      setServicioDetalle(null);
                      abrirSolicitud(elegido);
                    }}
                  >
                    Solicitar este servicio
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {servicioSolicitar && (
          <div
            className="modal d-block"
            tabIndex="-1"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content rounded-4 border-0 shadow">
                <form onSubmit={enviarSolicitud}>
                  <div className="modal-header">
                    <h5 className="modal-title fw-bold">
                      Solicitar: {servicioSolicitar.nombre}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setServicioSolicitar(null)}
                    ></button>
                  </div>
                  <div className="modal-body">
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Nombre completo
                      </label>
                      <input
                        type="text"
                        maxLength={LIMITES.nombre}
                        className="form-control"
                        required
                        value={nombre}
                        onChange={(e) =>
                          setNombre(e.target.value.slice(0, LIMITES.nombre))
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Correo electrónico
                      </label>
                      <input
                        type="email"
                        maxLength={LIMITES.correo}
                        className="form-control"
                        required
                        value={correo}
                        onChange={(e) =>
                          setCorreo(e.target.value.slice(0, LIMITES.correo))
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Motocicleta / Referencia (opcional)
                      </label>
                      <input
                        type="text"
                        maxLength={LIMITES.motoInteres}
                        className="form-control"
                        placeholder="Ej. Honda XRE 300"
                        value={motoInteres}
                        onChange={(e) =>
                          setMotoInteres(
                            e.target.value.slice(0, LIMITES.motoInteres)
                          )
                        }
                      />
                    </div>

                    <div className="mb-2">
                      <label className="form-label small fw-semibold">
                        Detalles de la solicitud
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        maxLength={LIMITES.nota}
                        required
                        value={nota}
                        onChange={(e) =>
                          setNota(e.target.value.slice(0, LIMITES.nota))
                        }
                      ></textarea>
                    </div>
                  </div>
                  <div className="modal-footer">
                    {!usuario && (
                      <button
                        type="button"
                        className="btn btn-link btn-sm me-auto"
                        onClick={() => {
                          setServicioSolicitar(null);
                          setVista('login');
                        }}
                      >
                        Iniciar sesión
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => setServicioSolicitar(null)}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="btn btn-danger btn-sm fw-bold"
                      disabled={enviando}
                    >
                      {enviando ? 'Enviando...' : 'Confirmar solicitud'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}