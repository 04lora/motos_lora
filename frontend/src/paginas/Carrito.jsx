import { obtenerUrlImagenMoto } from '../utils/imagenMoto';

export default function Carrito({
  carrito,
  setVista,
  onCambiarCantidad,
  onEliminarItem,
  onVaciarCarrito,
  costoEnvio = 0,
}) {
  const items = Array.isArray(carrito) ? carrito : [];

  const formatearPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-CO');

  const subtotal = items.reduce(
    (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 1),
    0
  );

  const envio = items.length > 0 ? Number(costoEnvio || 0) : 0;
  const total = subtotal + envio;

  const handleIrCheckout = () => {
    if (items.length === 0) return;
    setVista('checkout');
  };

  return (
    <main className="bg-white text-dark min-vh-100 py-5">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h1 className="fw-bold display-5 text-dark mb-1">Tu Carrito</h1>
            <p className="text-muted mb-0">
              Revisa tus motocicletas seleccionadas, ajusta cantidades y
              continúa al checkout.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-outline-dark btn-sm"
            onClick={() => setVista('productos')}
          >
            &larr; Seguir explorando
          </button>
        </div>

        {items.length === 0 ? (
          <div className="card border-0 bg-light rounded-4 p-5 text-center shadow-sm">
            <h3 className="fw-bold mb-2">Tu carrito está vacío</h3>
            <p className="text-muted mb-4">
              Agrega una o más motocicletas desde el catálogo para iniciar tu
              pedido.
            </p>
            <div>
              <button
                type="button"
                className="btn btn-danger px-4 py-2 fw-bold"
                onClick={() => setVista('productos')}
              >
                Ver catálogo de motos
              </button>
            </div>
          </div>
        ) : (
          <div className="row g-4 align-items-start">
            <div className="col-lg-8">
              <div className="d-flex flex-column gap-3">
                {items.map((item) => {
                  const urlFoto = obtenerUrlImagenMoto(item.imagen);
                  const stockMax =
                    typeof item.stock === 'number' && item.stock > 0
                      ? item.stock
                      : 99;
                  const cantidad = Number(item.cantidad || 1);
                  const subtotalItem = Number(item.precio || 0) * cantidad;

                  return (
                    <div
                      key={item.id}
                      className="card border-0 bg-light rounded-4 p-3 shadow-sm"
                    >
                      <div className="row g-3 align-items-center">
                        <div className="col-sm-3 text-center">
                          {urlFoto ? (
                            <img
                              src={urlFoto}
                              alt={item.nombre}
                              className="img-fluid rounded-3"
                              style={{
                                height: '105px',
                                width: '100%',
                                objectFit: 'cover',
                              }}
                            />
                          ) : (
                            <div className="bg-white rounded-3 py-4 small text-muted border">
                              Sin imagen
                            </div>
                          )}
                        </div>

                        <div className="col-sm-5">
                          <span className="badge text-bg-dark mb-1">
                            {item.categoria || 'General'}
                          </span>
                          <h4 className="fw-bold fs-5 text-danger mb-1">
                            {item.nombre}
                          </h4>
                          <div className="small text-muted">
                            Unitario: ${formatearPrecio(item.precio)}
                          </div>
                          <div className="small text-secondary">
                            Stock disponible: {stockMax}
                          </div>
                        </div>

                        <div className="col-sm-4 text-sm-end">
                          <div className="btn-group btn-group-sm mb-2">
                            <button
                              type="button"
                              className="btn btn-outline-dark"
                              disabled={cantidad <= 1}
                              onClick={() =>
                                onCambiarCantidad &&
                                onCambiarCantidad(item.id, cantidad - 1)
                              }
                            >
                              -
                            </button>
                            <span className="btn btn-white border px-3 fw-bold">
                              {cantidad}
                            </span>
                            <button
                              type="button"
                              className="btn btn-outline-dark"
                              disabled={cantidad >= stockMax}
                              onClick={() =>
                                onCambiarCantidad &&
                                onCambiarCantidad(item.id, cantidad + 1)
                              }
                            >
                              +
                            </button>
                          </div>

                          <div className="fw-bold fs-5 text-dark mb-2">
                            ${formatearPrecio(subtotalItem)}
                          </div>

                          <button
                            type="button"
                            className="btn btn-link text-danger btn-sm p-0 text-decoration-none"
                            onClick={() =>
                              onEliminarItem && onEliminarItem(item.id)
                            }
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3">
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => onVaciarCarrito && onVaciarCarrito()}
                >
                  Vaciar carrito
                </button>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card border-0 bg-light rounded-4 p-4 shadow-sm">
                <h3 className="fw-bold fs-4 mb-3">Resumen del pedido</h3>

                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary">Subtotal</span>
                  <span className="fw-semibold">${formatearPrecio(subtotal)}</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span className="text-secondary">
                    Envío / logística estimada
                  </span>
                  <span className="fw-semibold">
                    {envio > 0 ? `$${formatearPrecio(envio)}` : 'Por calcular'}
                  </span>
                </div>

                <hr />

                <div className="d-flex justify-content-between align-items-center mb-4">
                  <span className="fw-bold fs-5">Total</span>
                  <span className="fw-bold fs-4 text-danger">
                    ${formatearPrecio(total)}
                  </span>
                </div>

                <button
                  type="button"
                  className="btn btn-danger w-100 py-2 fw-bold"
                  onClick={handleIrCheckout}
                >
                  Finalizar compra
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}