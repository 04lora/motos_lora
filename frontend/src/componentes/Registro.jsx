import { useState } from "react";

const FORM_USUARIO_VACIO = {
  correo: "",
  contrasena: "",
  confirmarClave: "",
  nombres: "",
  apellidos: "",
  tipoDocumento: "CC",
  numeroDocumento: "",
  telefono: "",
  ciudad: "Medellín",
  aceptaTerminos: true,
  aceptaDatos: true,
  rol: "cliente",
};

export default function ModalAgregarUsuario({ abierto, onCerrar, onUsuarioCreado }) {
  const [form, setForm] = useState(FORM_USUARIO_VACIO);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  if (!abierto) return null;

  const actualizarCampo = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const cerrarConLimpieza = () => {
    setError("");
    setForm(FORM_USUARIO_VACIO);
    onCerrar();
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if (form.contrasena.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (form.confirmarClave !== form.contrasena) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (form.nombres.trim().length < 2) {
      setError("Los nombres deben tener al menos 2 caracteres.");
      return;
    }
    if (form.apellidos.trim().length < 2) {
      setError("Los apellidos deben tener al menos 2 caracteres.");
      return;
    }
    if (!/^\d{6,12}$/.test(form.numeroDocumento.trim())) {
      setError("El número de documento debe tener entre 6 y 12 dígitos.");
      return;
    }
    if (!/^\d{7,15}$/.test(form.telefono.trim())) {
      setError("El teléfono debe tener entre 7 y 15 dígitos.");
      return;
    }
    if (!form.ciudad.trim()) {
      setError("La ciudad es obligatoria.");
      return;
    }
    if (!form.aceptaTerminos || !form.aceptaDatos) {
      setError("Debes marcar términos y autorización de datos.");
      return;
    }

    setEnviando(true);
    try {
      const nombresLimpios = form.nombres.trim();
      const apellidosLimpios = form.apellidos.trim();
      const nombreCompleto = `${nombresLimpios} ${apellidosLimpios}`.trim();

      const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + "/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: form.correo.trim().toLowerCase(),
          contrasena: form.contrasena,
          confirmarClave: form.confirmarClave,
          nombres: nombresLimpios,
          apellidos: apellidosLimpios,
          nombre: nombreCompleto,
          tipoDocumento: form.tipoDocumento,
          numeroDocumento: form.numeroDocumento.trim(),
          telefono: form.telefono.trim(),
          ciudad: form.ciudad.trim(),
          aceptaTerminos: form.aceptaTerminos,
          aceptaDatos: form.aceptaDatos,
          rol: form.rol,
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setError(
          typeof data.detail === "string"
            ? data.detail
            : Array.isArray(data.detail)
              ? data.detail.map((d) => d.msg).join(", ")
              : "No se pudo crear el usuario."
        );
        return;
      }

      setForm(FORM_USUARIO_VACIO);
      if (typeof onUsuarioCreado === "function") {
        onUsuarioCreado(data);
      }
      onCerrar();
    } catch {
      setError("Error de conexión con el servidor.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.72)",
        overflowY: "auto",
        padding: "24px 12px",
      }}
      onClick={cerrarConLimpieza}
    >
      <div
        className="modal-dialog modal-lg"
        style={{ margin: "0 auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-content text-light border border-secondary rounded-4 shadow-lg overflow-hidden"
          style={{ backgroundColor: "#1e2229", color: "#f8f9fa" }}
        >
          <div
            className="modal-header border-secondary"
            style={{ backgroundColor: "#1e2229", color: "#f8f9fa" }}
          >
            <h5 className="modal-title fw-bold text-warning">
              Agregar Nuevo Usuario
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="Cerrar"
              onClick={cerrarConLimpieza}
            ></button>
          </div>

          <form
            onSubmit={manejarEnvio}
            style={{ backgroundColor: "#1e2229", color: "#f8f9fa" }}
          >
            <div
              className="modal-body"
              style={{ backgroundColor: "#1e2229", color: "#f8f9fa" }}
            >
              {error && (
                <div className="alert alert-danger py-2" role="alert">
                  {error}
                </div>
              )}

              <div className="row g-3">
                {/* 1. Correo electrónico */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    1. Correo electrónico
                  </label>
                  <input
                    type="email"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.correo}
                    onChange={(e) => actualizarCampo("correo", e.target.value)}
                    placeholder="correo@ejemplo.com"
                    required
                  />
                </div>

                {/* 2. Contraseña */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    2. Contraseña
                  </label>
                  <input
                    type="password"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.contrasena}
                    onChange={(e) => actualizarCampo("contrasena", e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                  />
                </div>

                {/* 3. Confirmar contraseña */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    3. Confirmar contraseña
                  </label>
                  <input
                    type="password"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.confirmarClave}
                    onChange={(e) => actualizarCampo("confirmarClave", e.target.value)}
                    placeholder="Repite la contraseña"
                    required
                  />
                </div>

                {/* 4. Nombres */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    4. Nombres
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.nombres}
                    onChange={(e) => actualizarCampo("nombres", e.target.value)}
                    placeholder="Escribe los nombres"
                    required
                  />
                </div>

                {/* 5. Apellidos */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    5. Apellidos
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.apellidos}
                    onChange={(e) => actualizarCampo("apellidos", e.target.value)}
                    placeholder="Escribe los apellidos"
                    required
                  />
                </div>

                {/* 6. Tipo de documento */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    6. Tipo de documento
                  </label>
                  <select
                    className="form-select bg-dark text-light border-secondary"
                    value={form.tipoDocumento}
                    onChange={(e) => actualizarCampo("tipoDocumento", e.target.value)}
                  >
                    <option value="CC">Cédula de Ciudadanía (CC)</option>
                    <option value="TI">Tarjeta de Identidad (TI)</option>
                    <option value="CE">Cédula de Extranjería (CE)</option>
                    <option value="PAS">Pasaporte</option>
                  </select>
                </div>

                {/* 7. Número de documento */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    7. Número de documento
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.numeroDocumento}
                    onChange={(e) => actualizarCampo("numeroDocumento", e.target.value)}
                    placeholder="N° de documento"
                    required
                  />
                </div>

                {/* 8. Teléfono de contacto */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    8. Teléfono de contacto
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.telefono}
                    onChange={(e) => actualizarCampo("telefono", e.target.value)}
                    placeholder="Ingresa el teléfono"
                    required
                  />
                </div>

                {/* 9. Ciudad */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    9. Ciudad
                  </label>
                  <input
                    type="text"
                    className="form-control bg-dark text-light border-secondary"
                    value={form.ciudad}
                    onChange={(e) => actualizarCampo("ciudad", e.target.value)}
                    placeholder="Medellín"
                    required
                  />
                </div>

                {/* Rol del usuario */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    Rol
                  </label>
                  <select
                    className="form-select bg-dark text-light border-secondary"
                    value={form.rol}
                    onChange={(e) => actualizarCampo("rol", e.target.value)}
                  >
                    <option value="cliente">Cliente</option>
                    <option value="empleado">Empleado</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>

                {/* 10 y 11. Términos y Tratamiento de Datos */}
                <div className="col-12 pt-1 d-flex flex-column gap-2">
                  <div className="form-check">
                    <input
                      id="modal-acepta-terminos"
                      type="checkbox"
                      className="form-check-input"
                      checked={form.aceptaTerminos}
                      onChange={(e) => actualizarCampo("aceptaTerminos", e.target.checked)}
                    />
                    <label
                      htmlFor="modal-acepta-terminos"
                      className="form-check-label"
                      style={{ color: "#f8f9fa" }}
                    >
                      10. Acepto los Términos y Condiciones.
                    </label>
                  </div>

                  <div className="form-check">
                    <input
                      id="modal-acepta-datos"
                      type="checkbox"
                      className="form-check-input"
                      checked={form.aceptaDatos}
                      onChange={(e) => actualizarCampo("aceptaDatos", e.target.checked)}
                    />
                    <label
                      htmlFor="modal-acepta-datos"
                      className="form-check-label"
                      style={{ color: "#f8f9fa" }}
                    >
                      11. Autorizo el Tratamiento de Datos Personales.
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div
              className="modal-footer border-secondary"
              style={{ backgroundColor: "#1e2229", color: "#f8f9fa" }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={cerrarConLimpieza}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-danger btn-sm"
                disabled={enviando}
              >
                {enviando ? "Guardando..." : "Guardar Usuario"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}