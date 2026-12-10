import { useState, useEffect } from 'react';
import { obtenerUrlImagenMoto } from '../utils/imagenMoto';

export default function DetalleProductos({
  motoSeleccionada,
  setVista,
  onAgregarCarrito,
}) {
  const [motoExtra, setMotoExtra] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  const moto =
    motoExtra && motoSeleccionada && motoExtra.id === motoSeleccionada.id
      ? motoExtra
      : motoSeleccionada || null;

  useEffect(() => {
    if (!motoSeleccionada?.id) return;

    let activo = true;
    fetch(`${import.meta.env.VITE_API_URL || (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + ""}/motos/${motoSeleccionada.id}`)
      .then((resp) => (resp.ok ? resp.json() : null))
      .then((data) => {
        if (activo && data) {
          setMotoExtra(data);
        }
      })
      .catch(() => {});

    return () => {
      activo = false;
    };
  }, [motoSeleccionada]);

  const formatearPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-CO');

  if (!moto) {
    return (
      <main className="bg-white text-dark min-vh-100 py-5">
        <div className="container text-center py-5">
          <h2 className="fw-bold mb-3">No hay una motocicleta seleccionada</h2>
          <p className="text-muted mb-4">
            Vuelve al catálogo para elegir el modelo que deseas consultar.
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

  const urlFoto = obtenerUrlImagenMoto(moto.imagen);
  const stockActual = typeof moto.stock === 'number' ? moto.stock : 10;
  const disponible = moto.activo !== false && stockActual > 0;
  const cantidadSegura = Math.min(Math.max(1, cantidad), Math.max(1, stockActual));
  const subtotal = Number(moto.precio || 0) * cantidadSegura;

  const ajustarCantidad = (delta) => {
    setCantidad((prev) => {
      const base = Math.min(Math.max(1, prev), Math.max(1, stockActual));
      const siguiente = base + delta;
      if (siguiente < 1) return 1;
      if (siguiente > stockActual) return stockActual;
      return siguiente;
    });
  };

  const handleAgregar = (irAlCarrito = false) => {
    if (!disponible || typeof onAgregarCarrito !== 'function') return;
    onAgregarCarrito(moto, cantidadSegura);
    setAgregado(true);
    if (irAlCarrito) {
      setVista('carrito');
    }
  };

  return (
    <main className="bg-white text-dark min-vh-100 py-5">
      <div className="container">
        <div className="mb-4">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setVista('productos')}
          >
            &larr; Volver al catálogo
          </button>
        </div>

        <div className="card border-0 bg-light rounded-4 shadow-sm overflow-hidden">
          <div className="row g-0 align-items-center">
            <div className="col-lg-6 p-4 text-center bg-white">
              {urlFoto ? (
                <img
                  src={urlFoto}
                  alt={moto.nombre}
                  className="img-fluid rounded-4"
                  style={{ maxHeight: '420px', objectFit: 'cover', width: '100%' }}
                />
              ) : (
                <div className="py-5 text-muted">Sin imagen disponible</div>
              )}
            </div>

            <div className="col-lg-6 p-4 p-md-5">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <span className="badge text-bg-dark">
                  {moto.categoria || 'General'}
                </span>
                <span
                  className={`badge ${
                    disponible ? 'text-bg-success' : 'text-bg-secondary'
                  }`}
                >
                  {disponible
                    ? `En stock: ${stockActual} unidades`
                    : 'Sin disponibilidad'}
                </span>
              </div>

              <h1 className="fw-bold text-danger display-6 mb-3">
                {moto.nombre}
              </h1>

              <p className="text-secondary fs-6 mb-4">
                {moto.descripcion ||
                  'Motocicleta disponible en el inventario oficial de Motos Lora.'}
              </p>

              <div className="bg-white rounded-3 p-3 border mb-4">
                <div className="small text-muted">Precio unitario</div>
                <div className="fs-2 fw-bold text-danger">
                  ${formatearPrecio(moto.precio)}
                </div>
              </div>

              {disponible && (
                <div className="mb-4">
                  <label className="form-label fw-semibold small text-secondary">
                    Cantidad
                  </label>
                  <div className="d-flex align-items-center gap-3">
                    <div className="btn-group" role="group">
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => ajustarCantidad(-1)}
                        disabled={cantidadSegura <= 1}
                      >
                        -
                      </button>
                      <span className="btn btn-light border px-4 fw-bold">
                        {cantidadSegura}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        onClick={() => ajustarCantidad(1)}
                        disabled={cantidadSegura >= stockActual}
                      >
                        +
                      </button>
                    </div>

                    <span className="text-muted small">
                      Subtotal: <strong>${formatearPrecio(subtotal)}</strong>
                    </span>
                  </div>
                </div>
              )}

              {agregado && (
                <div className="alert alert-success py-2 small" role="alert">
                  Producto agregado al carrito ({cantidadSegura}{' '}
                  {cantidadSegura === 1 ? 'unidad' : 'unidades'}).
                </div>
              )}

              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-danger fw-bold px-4 py-2 flex-fill"
                  disabled={!disponible}
                  onClick={() => handleAgregar(false)}
                >
                  Agregar al carrito
                </button>
                <button
                  type="button"
                  className="btn btn-dark fw-bold px-4 py-2 flex-fill"
                  disabled={!disponible}
                  onClick={() => handleAgregar(true)}
                >
                  Agregar e ir al carrito
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}