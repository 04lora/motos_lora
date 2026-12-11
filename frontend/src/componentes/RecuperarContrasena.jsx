import { useState } from 'react';

const LIMITES = {
  correo: 40,
  codigo: 6,
  contrasena: 50,
};

export default function RecuperarContrasena({ onVolverLogin }) {
  const [paso, setPaso] = useState(1); // 1: pedir código | 2: confirmar código + nueva contraseña
  const [correo, setCorreo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [verClaves, setVerClaves] = useState(false);

  const [cargando, setCargando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [codigoLocal, setCodigoLocal] = useState('');

  const coinciden =
    confirmarContrasena.length > 0 && nuevaContrasena === confirmarContrasena;
  const noCoinciden =
    confirmarContrasena.length > 0 && nuevaContrasena !== confirmarContrasena;

  const estiloTextoOscuro = { color: '#111827' };
  const estiloEtiqueta = { color: '#1f2937', fontWeight: 600 };
  const estiloSubtexto = { color: '#4b5563' };
  const estiloInput = {
    backgroundColor: '#ffffff',
    color: '#111827',
    borderColor: '#cbd5e1',
  };

  const manejarSolicitarCodigo = async (e) => {
    e.preventDefault();
    setMensajeExito('');
    setMensajeError('');
    setCodigoLocal('');

    setCargando(true);
    try {
      const resp = await fetch(
        (import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com') +
          '/auth/solicitar-recuperacion',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ correo: correo.trim() }),
        }
      );

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setMensajeError(data.detail || 'No se pudo generar el código.');
        return;
      }

      setMensajeExito(
        data.mensaje || 'Código generado para confirmar la recuperación.'
      );
      if (data.codigo_local) {
        setCodigoLocal(data.codigo_local);
        setCodigo(String(data.codigo_local).slice(0, LIMITES.codigo));
      }
      setPaso(2);
    } catch {
      setMensajeError('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  const manejarConfirmarCambio = async (e) => {
    e.preventDefault();
    setMensajeExito('');
    setMensajeError('');

    if (!codigo.trim()) {
      setMensajeError('Ingresa el código de confirmación.');
      return;
    }

    if (nuevaContrasena.length < 6) {
      setMensajeError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (nuevaContrasena !== confirmarContrasena) {
      setMensajeError('La confirmación no coincide con la nueva contraseña.');
      return;
    }

    setCargando(true);
    try {
      const resp = await fetch(
        (import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com') +
          '/auth/confirmar-recuperacion',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            correo: correo.trim(),
            codigo: codigo.trim(),
            nueva_contrasena: nuevaContrasena,
            confirmar_contrasena: confirmarContrasena,
          }),
        }
      );

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setMensajeError(data.detail || 'No se pudo confirmar el cambio.');
        return;
      }

      setMensajeExito(
        data.mensaje ||
          'Contraseña confirmada y actualizada correctamente. Ya puedes iniciar sesión.'
      );
      setCodigo('');
      setNuevaContrasena('');
      setConfirmarContrasena('');
      setCodigoLocal('');
      setPaso(1);
    } catch {
      setMensajeError('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="container py-5" style={estiloTextoOscuro}>
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div
            className="card shadow border rounded-4 p-4"
            style={{ backgroundColor: '#ffffff', color: '#111827' }}
          >
            <div className="text-center mb-4">
              <i
                className="bi bi-shield-lock-fill fs-1"
                style={{ color: '#dc2626' }}
              ></i>
              <h3 className="fw-bold mt-2" style={estiloTextoOscuro}>
                Recuperar Contraseña
              </h3>
              <span
                className="badge rounded-pill mt-1"
                style={{ backgroundColor: '#fef3c7', color: '#92400e' }}
              >
                Modo local (sin correo externo)
              </span>
              <p className="small mt-2 mb-0" style={estiloSubtexto}>
                {paso === 1
                  ? 'Paso 1: Ingresa tu correo registrado para generar el código local.'
                  : 'Paso 2: Verifica el código y confirma tu nueva contraseña.'}
              </p>
            </div>

            {mensajeExito && (
              <div className="alert alert-success" role="alert">
                <div>{mensajeExito}</div>
                {codigoLocal && (
                  <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top border-success-subtle">
                    <span>
                      Código: <strong className="fs-6">{codigoLocal}</strong>
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-success"
                      onClick={() =>
                        setCodigo(String(codigoLocal).slice(0, LIMITES.codigo))
                      }
                    >
                      Usar código
                    </button>
                  </div>
                )}
              </div>
            )}

            {mensajeError && (
              <div className="alert alert-danger" role="alert">
                {mensajeError}
              </div>
            )}

            {paso === 1 ? (
              <form onSubmit={manejarSolicitarCodigo}>
                <div className="mb-4">
                  <label
                    htmlFor="recCorreo"
                    className="form-label"
                    style={estiloEtiqueta}
                  >
                    Correo electrónico registrado
                  </label>
                  <input
                    id="recCorreo"
                    type="email"
                    className="form-control"
                    style={estiloInput}
                    placeholder="Ingresa tu correo"
                    maxLength={LIMITES.correo}
                    value={correo}
                    onChange={(e) =>
                      setCorreo(e.target.value.slice(0, LIMITES.correo))
                    }
                    required
                  />
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-danger fw-semibold"
                    disabled={cargando}
                  >
                    {cargando ? 'Generando código...' : 'Generar código local'}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={onVolverLogin}
                  >
                    Volver a Iniciar Sesión
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={manejarConfirmarCambio}>
                <div className="mb-3">
                  <label
                    htmlFor="recCorreoPaso2"
                    className="form-label"
                    style={estiloEtiqueta}
                  >
                    Correo electrónico
                  </label>
                  <input
                    id="recCorreoPaso2"
                    type="email"
                    className="form-control"
                    style={{ ...estiloInput, backgroundColor: '#f3f4f6' }}
                    maxLength={LIMITES.correo}
                    value={correo}
                    onChange={(e) =>
                      setCorreo(e.target.value.slice(0, LIMITES.correo))
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="recCodigo"
                    className="form-label"
                    style={estiloEtiqueta}
                  >
                    Código de confirmación (6 dígitos)
                  </label>
                  <input
                    id="recCodigo"
                    type="text"
                    maxLength={LIMITES.codigo}
                    className="form-control"
                    style={estiloInput}
                    placeholder="Ej. 482910"
                    value={codigo}
                    onChange={(e) =>
                      setCodigo(e.target.value.slice(0, LIMITES.codigo))
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="recNueva"
                    className="form-label"
                    style={estiloEtiqueta}
                  >
                    Nueva contraseña
                  </label>
                  <input
                    id="recNueva"
                    type={verClaves ? 'text' : 'password'}
                    className="form-control"
                    style={estiloInput}
                    placeholder="Mínimo 6 caracteres"
                    maxLength={LIMITES.contrasena}
                    value={nuevaContrasena}
                    onChange={(e) =>
                      setNuevaContrasena(
                        e.target.value.slice(0, LIMITES.contrasena)
                      )
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label
                    htmlFor="recConfirmar"
                    className="form-label"
                    style={estiloEtiqueta}
                  >
                    Confirmar nueva contraseña
                  </label>
                  <input
                    id="recConfirmar"
                    type={verClaves ? 'text' : 'password'}
                    className={`form-control ${
                      noCoinciden
                        ? 'is-invalid'
                        : coinciden
                        ? 'is-valid'
                        : ''
                    }`}
                    style={estiloInput}
                    placeholder="Repite tu nueva contraseña"
                    maxLength={LIMITES.contrasena}
                    value={confirmarContrasena}
                    onChange={(e) =>
                      setConfirmarContrasena(
                        e.target.value.slice(0, LIMITES.contrasena)
                      )
                    }
                    required
                  />
                  {noCoinciden && (
                    <div
                      className="d-block small mt-1 fw-semibold"
                      style={{ color: '#dc2626' }}
                    >
                      Las contraseñas no coinciden.
                    </div>
                  )}
                  {coinciden && (
                    <div
                      className="d-block small mt-1 fw-semibold"
                      style={{ color: '#15803d' }}
                    >
                      Las contraseñas coinciden.
                    </div>
                  )}
                </div>

                <div className="form-check mb-4">
                  <input
                    id="verClavesCheck"
                    type="checkbox"
                    className="form-check-input"
                    checked={verClaves}
                    onChange={(e) => setVerClaves(e.target.checked)}
                  />
                  <label
                    htmlFor="verClavesCheck"
                    className="form-check-label small"
                    style={estiloSubtexto}
                  >
                    Mostrar contraseñas
                  </label>
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-danger fw-semibold"
                    disabled={cargando}
                  >
                    {cargando
                      ? 'Confirmando...'
                      : 'Confirmar y cambiar contraseña'}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => {
                      setPaso(1);
                      setMensajeError('');
                    }}
                  >
                    Cambiar correo o generar otro código
                  </button>

                  <button
                    type="button"
                    className="btn btn-link btn-sm text-decoration-none"
                    style={estiloSubtexto}
                    onClick={onVolverLogin}
                  >
                    Volver a Iniciar Sesión
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}