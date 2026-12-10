import { useState, useEffect, useMemo } from 'react';
import { obtenerUrlImagenMoto } from '../utils/imagenMoto';

export default function Productos({
  setVista,
  onAgregarCarrito,
  onVerDetalle,
}) {
  const [motos, setMotos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todas');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [agregadoId, setAgregadoId] = useState(null);

  useEffect(() => {
    let activo = true;

    const cargarMotos = async () => {
      try {
        const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/motos/');
        if (!resp.ok) throw new Error();
        const data = await resp.json();
        if (activo) {
          setMotos(Array.isArray(data) ? data : []);
        }
      } catch {
        if (activo) {
          setErrorMsg('No se pudieron cargar las motocicletas del catálogo.');
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarMotos();

    return () => {
      activo = false;
    };
  }, []);

  const motosActivas = useMemo(
    () => motos.filter((m) => m.activo !== false),
    [motos]
  );

  const categorias = useMemo(() => {
    const setCats = new Set(['Todas']);
    motosActivas.forEach((m) => {
      if (m.categoria && m.categoria.trim()) {
        setCats.add(m.categoria.trim());
      }
    });
    return Array.from(setCats);
  }, [motosActivas]);

  const motosFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return motosActivas.filter((m) => {
      const stockActual = typeof m.stock === 'number' ? m.stock : 10;
      const disponible = stockActual > 0;

      if (soloDisponibles && !disponible) return false;

      if (
        categoriaSeleccionada !== 'Todas' &&
        (m.categoria || 'General').trim() !== categoriaSeleccionada
      ) {
        return false;
      }

      if (!q) return true;
      const nombre = (m.nombre || '').toLowerCase();
      const desc = (m.descripcion || '').toLowerCase();
      const cat = (m.categoria || '').toLowerCase();
      return nombre.includes(q) || desc.includes(q) || cat.includes(q);
    });
  }, [motosActivas, busqueda, categoriaSeleccionada, soloDisponibles]);

  const formatearPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-CO');

  const handleAgregar = (moto) => {
    const stockActual = typeof moto.stock === 'number' ? moto.stock : 10;
    if (moto.activo === false || stockActual <= 0) return;

    if (typeof onAgregarCarrito === 'function') {
      onAgregarCarrito(moto, 1);
      setAgregadoId(moto.id);
      setTimeout(() => {
        setAgregadoId((prev) => (prev === moto.id ? null : prev));
      }, 1500);
    }
  };

  return (
    <main className="bg-white text-dark min-vh-100">
      <div className="container text-center py-5">
        <h1 className="fw-bold display-4 text-dark">Nuestro Catálogo</h1>
        <p className="text-muted">
          Explora las motocicletas disponibles, filtra por categoría, consulta
          detalles y arma tu carrito.
        </p>
      </div>

      <div className="container pb-5">
        <div className="card border-0 bg-light rounded-4 p-3 p-md-4 mb-4 shadow-sm">
          <div className="row g-3 align-items-center">
            <div className="col-md-5">
              <label className="form-label small fw-semibold text-secondary mb-1">
                Buscar motocicleta
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Escribe nombre, descripción o categoría"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold text-secondary mb-1">
                Categoría
              </label>
              <select
                className="form-select"
                value={categoriaSeleccionada}
                onChange={(e) => setCategoriaSeleccionada(e.target.value)}
              >
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3 d-flex align-items-end">
              <div className="form-check mt-md-4">
                <input
                  id="filtroDisponibles"
                  type="checkbox"
                  className="form-check-input"
                  checked={soloDisponibles}
                  onChange={(e) => setSoloDisponibles(e.target.checked)}
                />
                <label
                  htmlFor="filtroDisponibles"
                  className="form-check-label small fw-semibold"
                >
                  Solo disponibles
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 pt-3 border-top">
            <div className="d-flex flex-wrap gap-2">
              {categorias.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoriaSeleccionada(cat)}
                  className={`btn btn-sm rounded-pill ${
                    categoriaSeleccionada === cat
                      ? 'btn-danger fw-semibold'
                      : 'btn-outline-secondary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <small className="text-muted mt-2 mt-md-0">
              Mostrando {motosFiltradas.length} de {motosActivas.length} referencias
            </small>
          </div>
        </div>

        {errorMsg && (
          <div className="alert alert-danger" role="alert">
            {errorMsg}
          </div>
        )}

        {cargando ? (
          <div className="text-center py-5 text-muted">
            Cargando catálogo de motocicletas...
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-3 g-4">
            {motosFiltradas.length > 0 ? (
              motosFiltradas.map((moto) => {
                const urlFoto = obtenerUrlImagenMoto(moto.imagen);
                const stockActual =
                  typeof moto.stock === 'number' ? moto.stock : 10;
                const disponible = stockActual > 0;

                return (
                  <div className="col" key={moto.id}>
                    <div className="card bg-light text-dark h-100 shadow-sm border-0 rounded-4 overflow-hidden p-3">
                      {urlFoto && (
                        <img
                          src={urlFoto}
                          className="card-img-top rounded-3"
                          alt={moto.nombre}
                          style={{ height: '220px', objectFit: 'cover' }}
                        />
                      )}

                      <div className="card-body d-flex flex-column px-2">
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                          <span className="badge text-bg-dark">
                            {moto.categoria || 'General'}
                          </span>
                          <span
                            className={`badge ${
                              disponible
                                ? 'text-bg-success'
                                : 'text-bg-secondary'
                            }`}
                          >
                            {disponible
                              ? `Disponible (${stockActual})`
                              : 'Agotado'}
                          </span>
                        </div>

                        <h3 className="card-title fw-bold text-danger fs-4 mb-2">
                          {moto.nombre}
                        </h3>
                        <p className="card-text text-secondary flex-grow-1 small">
                          {moto.descripcion}
                        </p>

                        <div className="mt-3 pt-3 border-top border-secondary-subtle">
                          <div className="fs-4 fw-bold text-danger mb-3">
                            ${formatearPrecio(moto.precio)}
                          </div>

                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-outline-dark btn-sm flex-fill"
                              onClick={() => {
                                if (typeof onVerDetalle === 'function') {
                                  onVerDetalle(moto);
                                } else {
                                  setVista('detalle_producto');
                                }
                              }}
                            >
                              Ver detalle
                            </button>

                            <button
                              type="button"
                              className="btn btn-danger btn-sm flex-fill fw-bold"
                              disabled={!disponible}
                              onClick={() => handleAgregar(moto)}
                            >
                              <i className="bi bi-cart-plus"></i>{' '}
                              {!disponible
                                ? 'Sin stock'
                                : agregadoId === moto.id
                                  ? 'Agregado'
                                  : 'Agregar al carrito'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-12 text-center py-5">
                <p className="text-muted fs-5">
                  No se encontraron motocicletas con esos filtros.
                </p>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm mt-2"
                  onClick={() => {
                    setBusqueda('');
                    setCategoriaSeleccionada('Todas');
                    setSoloDisponibles(false);
                  }}
                >
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}