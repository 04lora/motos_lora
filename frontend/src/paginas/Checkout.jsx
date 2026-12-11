import { useState, useMemo } from 'react';
import { obtenerUrlImagenMoto } from '../utils/imagenMoto';

const LIMITES = {
  nombreCliente: 30,
  correoCliente: 40,
  telefonoCliente: 15,
  ciudad: 80,
  direccionEntrega: 100,
};

const DEPARTAMENTOS_COSTO = {
  Antioquia: 0,
  Cundinamarca: 180000,
  'Valle del Cauca': 190000,
  Santander: 170000,
  Atlántico: 220000,
  Otro: 210000,
};

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONO = /^[0-9+\s()-]{7,15}$/;

export default function Checkout({
  usuario,
  carrito,
  setVista,
  onVaciarCarrito,
  onCompraExitosa,
}) {
  const items = Array.isArray(carrito) ? carrito : [];

  const [nombreCliente, setNombreCliente] = useState(
    () => (usuario?.nombre || '').slice(0, LIMITES.nombreCliente)
  );
  const [correoCliente, setCorreoCliente] = useState(
    () => (usuario?.correo || '').slice(0, LIMITES.correoCliente)
  );
  const [telefonoCliente, setTelefonoCliente] = useState(
    () => (usuario?.telefono || '').slice(0, LIMITES.telefonoCliente)
  );
  const [direccionEntrega, setDireccionEntrega] = useState('');
  const [ciudad, setCiudad] = useState(
    () => (usuario?.ciudad || 'Medellín').slice(0, LIMITES.ciudad)
  );
  const [departamento, setDepartamento] = useState('Antioquia');
  const [estadoSimuladoPago, setEstadoSimuladoPago] = useState('Aprobada');

  const [tocados, setTocados] = useState({});
  const [procesando, setProcesando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resultadoPago, setResultadoPago] = useState(null);

  const erroresCampos = useMemo(() => {
    const errs = {};

    if (!nombreCliente.trim()) {
      errs.nombreCliente = 'El nombre es obligatorio.';
    } else if (nombreCliente.trim().length < 3) {
      errs.nombreCliente = 'Ingresa al menos 3 caracteres.';
    } else if (nombreCliente.trim().length > LIMITES.nombreCliente) {
      errs.nombreCliente = `Máximo ${LIMITES.nombreCliente} caracteres.`;
    }

    if (!correoCliente.trim()) {
      errs.correoCliente = 'El correo es obligatorio.';
    } else if (correoCliente.trim().length > LIMITES.correoCliente) {
      errs.correoCliente = `Máximo ${LIMITES.correoCliente} caracteres.`;
    } else if (!REGEX_EMAIL.test(correoCliente.trim())) {
      errs.correoCliente = 'Ingresa un correo electrónico válido.';
    }

    if (!telefonoCliente.trim()) {
      errs.telefonoCliente = 'El teléfono es obligatorio.';
    } else if (!REGEX_TELEFONO.test(telefonoCliente.trim())) {
      errs.telefonoCliente = 'Ingresa un teléfono válido (7 a 15 dígitos).';
    }

    if (!ciudad.trim()) {
      errs.ciudad = 'La ciudad es obligatoria.';
    } else if (ciudad.trim().length < 3) {
      errs.ciudad = 'Ingresa una ciudad válida.';
    } else if (ciudad.trim().length > LIMITES.ciudad) {
      errs.ciudad = `Máximo ${LIMITES.ciudad} caracteres.`;
    }

    if (!direccionEntrega.trim()) {
      errs.direccionEntrega = 'La dirección de entrega es obligatoria.';
    } else if (direccionEntrega.trim().length < 6) {
      errs.direccionEntrega = 'Especifica una dirección más completa.';
    } else if (direccionEntrega.trim().length > LIMITES.direccionEntrega) {
      errs.direccionEntrega = `Máximo ${LIMITES.direccionEntrega} caracteres.`;
    }

    return errs;
  }, [
    nombreCliente,
    correoCliente,
    telefonoCliente,
    ciudad,
    direccionEntrega,
  ]);

  const formularioValido = Object.keys(erroresCampos).length === 0;

  const marcarTocado = (campo) => {
    setTocados((prev) => ({ ...prev, [campo]: true }));
  };

  const claseInput = (campo, valor) => {
    if (!tocados[campo]) return 'form-control';
    if (erroresCampos[campo]) return 'form-control is-invalid';
    if (valor.trim()) return 'form-control is-valid';
    return 'form-control';
  };

  const formatearPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-CO');

  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 1),
    0
  );

  const tarifaDepartamento =
    DEPARTAMENTOS_COSTO[departamento] ?? DEPARTAMENTOS_COSTO.Otro;
  const esMedellin = ciudad.trim().toLowerCase().includes('medell');
  const costoEnvio =
    items.length === 0
      ? 0
      : esMedellin && departamento === 'Antioquia'
        ? 0
        : tarifaDepartamento;
  const total = subtotal + costoEnvio;

  if (!usuario?.id) {
    return (
      <main className="bg-white text-dark min-vh-100 py-5">
        <div className="container text-center py-5">
          <h2 className="fw-bold mb-3">Inicia sesión para completar tu compra</h2>
          <p className="text-muted mb-4">
            Necesitas una cuenta activa para registrar tu pedido y gestionar el
            pago.
          </p>
          <button
            type="button"
            className="btn btn-danger px-4 fw-bold"
            onClick={() => setVista('login')}
          >
            Ir a iniciar sesión
          </button>
        </div>
      </main>
    );
  }

  if (items.length === 0 && !resultadoPago) {
    return (
      <main className="bg-white text-dark min-vh-100 py-5">
        <div className="container text-center py-5">
          <h2 className="fw-bold mb-3">No tienes productos en el checkout</h2>
          <p className="text-muted mb-4">
            Agrega motocicletas desde el catálogo antes de confirmar tu pedido.
          </p>
          <button
            type="button"
            className="btn btn-danger px-4 fw-bold"
            onClick={() => setVista('productos')}
          >
            Ir al catálogo
          </button>
        </div>
      </main>
    );
  }

  const handleConfirmarPedidoYPago = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    setTocados({
      nombreCliente: true,
      correoCliente: true,
      telefonoCliente: true,
      ciudad: true,
      direccionEntrega: true,
    });

    if (!formularioValido) {
      setErrorMsg('Corrige los campos marcados antes de continuar.');
      return;
    }

    setProcesando(true);

    try {
      const apiBase =
        import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com';

      const respPedido = await fetch(apiBase + '/pedidos/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_id: usuario.id,
          items: items.map((item) => ({
            moto_id: item.id,
            cantidad: Number(item.cantidad || 1),
          })),
          nombre_cliente: nombreCliente.trim(),
          correo_cliente: correoCliente.trim(),
          telefono_cliente: telefonoCliente.trim(),
          direccion_entrega: direccionEntrega.trim(),
          ciudad: ciudad.trim(),
          departamento,
          costo_envio: costoEnvio,
        }),
      });

      const dataPedido = await respPedido.json().catch(() => ({}));
      if (!respPedido.ok) {
        throw new Error(dataPedido.detail || 'No se pudo crear el pedido.');
      }

      const respPago = await fetch(apiBase + '/pagos/iniciar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pedido_id: dataPedido.pedido_id,
          metodo_simulado: estadoSimuladoPago,
        }),
      });

      const dataPago = await respPago.json().catch(() => ({}));
      if (!respPago.ok) {
        throw new Error(
          dataPago.detail || 'El pedido se creó, pero falló la pasarela.'
        );
      }

      setResultadoPago({
        ...dataPedido,
        ...dataPago,
      });

      if (typeof onVaciarCarrito === 'function') {
        onVaciarCarrito();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error al procesar el checkout.');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <main className="bg-white text-dark min-vh-100 py-5">
      <div className="container">
        <div className="mb-4">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setVista('carrito')}
          >
            &larr; Volver al carrito
          </button>
        </div>

        <h1 className="fw-bold display-5 text-dark mb-2">Checkout y Pago</h1>
        <p className="text-muted mb-4">
          Verifica tus datos de entrega, el total de tu orden y procesa el pago
          en pasarela de pruebas (Wompi Sandbox).
        </p>

        {errorMsg && (
          <div className="alert alert-danger" role="alert">
            {errorMsg}
          </div>
        )}

        {resultadoPago ? (
          <div className="card border-0 bg-light rounded-4 p-4 p-md-5 shadow-sm">
            <h2 className="fw-bold text-success mb-2">
              Orden #{resultadoPago.pedido_id} registrada
            </h2>
            <p className="text-secondary mb-4">
              Referencia de transacción: <strong>{resultadoPago.referencia}</strong>
            </p>

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <div className="bg-white p-3 rounded-3 border">
                  <div className="small text-muted">Estado del pago</div>
                  <div className="fw-bold fs-5 text-dark">
                    {resultadoPago.estado_transaccion}
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="bg-white p-3 rounded-3 border">
                  <div className="small text-muted">Estado del pedido</div>
                  <div className="fw-bold fs-5 text-dark">
                    {resultadoPago.estado_pedido}
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="bg-white p-3 rounded-3 border">
                  <div className="small text-muted">Monto total</div>
                  <div className="fw-bold fs-5 text-danger">
                    ${formatearPrecio(resultadoPago.monto)} COP
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-danger fw-bold px-4"
                onClick={() => {
                  if (typeof onCompraExitosa === 'function') {
                    onCompraExitosa();
                  } else {
                    setVista('cliente');
                  }
                }}
              >
                Ir a mis pedidos
              </button>
              <button
                type="button"
                className="btn btn-outline-dark px-4"
                onClick={() => setVista('productos')}
              >
                Seguir comprando
              </button>
            </div>
          </div>
        ) : (
          <div className="row g-4 align-items-start">
            <div className="col-lg-7">
              <form
                noValidate
                onSubmit={handleConfirmarPedidoYPago}
                className="card border-0 bg-light rounded-4 p-4 shadow-sm"
              >
                <h3 className="fw-bold fs-4 mb-3">Datos de entrega</h3>

                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      maxLength={LIMITES.nombreCliente}
                      className={claseInput('nombreCliente', nombreCliente)}
                      value={nombreCliente}
                      onBlur={() => marcarTocado('nombreCliente')}
                      onChange={(e) => {
                        marcarTocado('nombreCliente');
                        setNombreCliente(
                          e.target.value.slice(0, LIMITES.nombreCliente)
                        );
                      }}
                    />
                    {tocados.nombreCliente && erroresCampos.nombreCliente && (
                      <div className="invalid-feedback">
                        {erroresCampos.nombreCliente}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      maxLength={LIMITES.correoCliente}
                      className={claseInput('correoCliente', correoCliente)}
                      value={correoCliente}
                      onBlur={() => marcarTocado('correoCliente')}
                      onChange={(e) => {
                        marcarTocado('correoCliente');
                        setCorreoCliente(
                          e.target.value.slice(0, LIMITES.correoCliente)
                        );
                      }}
                    />
                    {tocados.correoCliente && erroresCampos.correoCliente && (
                      <div className="invalid-feedback">
                        {erroresCampos.correoCliente}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Teléfono de contacto
                    </label>
                    <input
                      type="tel"
                      maxLength={LIMITES.telefonoCliente}
                      className={claseInput('telefonoCliente', telefonoCliente)}
                      placeholder="Escribe tu número de teléfono"
                      value={telefonoCliente}
                      onBlur={() => marcarTocado('telefonoCliente')}
                      onChange={(e) => {
                        marcarTocado('telefonoCliente');
                        setTelefonoCliente(
                          e.target.value.slice(0, LIMITES.telefonoCliente)
                        );
                      }}
                    />
                    {tocados.telefonoCliente && erroresCampos.telefonoCliente && (
                      <div className="invalid-feedback">
                        {erroresCampos.telefonoCliente}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Departamento
                    </label>
                    <select
                      className="form-select"
                      value={departamento}
                      onChange={(e) => setDepartamento(e.target.value)}
                    >
                      {Object.keys(DEPARTAMENTOS_COSTO).map((dep) => (
                        <option key={dep} value={dep}>
                          {dep}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Ciudad / Municipio
                    </label>
                    <input
                      type="text"
                      maxLength={LIMITES.ciudad}
                      className={claseInput('ciudad', ciudad)}
                      value={ciudad}
                      onBlur={() => marcarTocado('ciudad')}
                      onChange={(e) => {
                        marcarTocado('ciudad');
                        setCiudad(e.target.value.slice(0, LIMITES.ciudad));
                      }}
                    />
                    {tocados.ciudad && erroresCampos.ciudad && (
                      <div className="invalid-feedback">
                        {erroresCampos.ciudad}
                      </div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">
                      Dirección de entrega
                    </label>
                    <input
                      type="text"
                      maxLength={LIMITES.direccionEntrega}
                      className={claseInput('direccionEntrega', direccionEntrega)}
                      placeholder="Carrera / Calle, barrio, referencia"
                      value={direccionEntrega}
                      onBlur={() => marcarTocado('direccionEntrega')}
                      onChange={(e) => {
                        marcarTocado('direccionEntrega');
                        setDireccionEntrega(
                          e.target.value.slice(0, LIMITES.direccionEntrega)
                        );
                      }}
                    />
                    {tocados.direccionEntrega &&
                      erroresCampos.direccionEntrega && (
                        <div className="invalid-feedback">
                          {erroresCampos.direccionEntrega}
                        </div>
                      )}
                  </div>
                </div>

                <h3 className="fw-bold fs-4 mb-2">
                  Pasarela de pagos (Wompi Sandbox)
                </h3>
                <p className="text-muted small mb-3">
                  Selecciona el resultado de prueba para simular la respuesta de la
                  pasarela sobre tu transacción:
                </p>

                <div className="mb-4">
                  <select
                    className="form-select"
                    value={estadoSimuladoPago}
                    onChange={(e) => setEstadoSimuladoPago(e.target.value)}
                  >
                    <option value="Aprobada">Aprobada (Pago exitoso)</option>
                    <option value="Pendiente">Pendiente (En validación)</option>
                    <option value="Rechazada">Rechazada (Fondos / declinada)</option>
                    <option value="Cancelada">Cancelada (Anulada por usuario)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-danger w-100 py-2 fw-bold"
                  disabled={procesando || !formularioValido}
                >
                  {procesando
                    ? 'Procesando orden y pago...'
                    : `Pagar $${formatearPrecio(total)} COP`}
                </button>
              </form>
            </div>

            <div className="col-lg-5">
              <div className="card border-0 bg-light rounded-4 p-4 shadow-sm">
                <h3 className="fw-bold fs-4 mb-3">Resumen de la orden</h3>

                <div className="d-flex flex-column gap-2 mb-3">
                  {items.map((item) => {
                    const urlFoto = obtenerUrlImagenMoto(item.imagen);
                    const cant = Number(item.cantidad || 1);
                    return (
                      <div
                        key={item.id}
                        className="d-flex align-items-center justify-content-between bg-white p-2 rounded-3 border"
                      >
                        <div className="d-flex align-items-center gap-2">
                          {urlFoto && (
                            <img
                              src={urlFoto}
                              alt={item.nombre}
                              className="rounded-2"
                              style={{
                                width: '48px',
                                height: '48px',
                                objectFit: 'cover',
                              }}
                            />
                          )}
                          <div>
                            <div className="fw-semibold small">{item.nombre}</div>
                            <div className="text-muted small">
                              Cant: {cant} &times; ${formatearPrecio(item.precio)}
                            </div>
                          </div>
                        </div>
                        <div className="fw-bold small">
                          ${formatearPrecio(Number(item.precio || 0) * cant)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary">Subtotal</span>
                  <span className="fw-semibold">${formatearPrecio(subtotal)}</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span className="text-secondary">Envío / logística</span>
                  <span className="fw-semibold">
                    {costoEnvio === 0
                      ? 'Gratis'
                      : `$${formatearPrecio(costoEnvio)}`}
                  </span>
                </div>

                <hr />

                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold fs-5">Total a pagar</span>
                  <span className="fw-bold fs-4 text-danger">
                    ${formatearPrecio(total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}