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
  activo: true,
};

const validarCampo = (nombreCampo, valor, estadoActual = {}) => {
  switch (nombreCampo) {
    case "correo": {
      const v = (valor || "").trim();
      if (!v) return "El correo es obligatorio.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        return "Ingresa un correo electrónico válido.";
      }
      return "";
    }
    case "contrasena": {
      if (!valor) return "La contraseña es obligatoria.";
      if (valor.length < 6) return "Mínimo 6 caracteres.";
      return "";
    }
    case "confirmarClave": {
      if (!valor) return "Confirma la contraseña.";
      if (valor !== estadoActual.contrasena) {
        return "Las contraseñas no coinciden.";
      }
      return "";
    }
    case "nombres": {
      const v = (valor || "").trim();
      if (!v) return "Los nombres son obligatorios.";
      if (v.length < 2) return "Escribe al menos 2 caracteres.";
      return "";
    }
    case "apellidos": {
      const v = (valor || "").trim();
      if (!v) return "Los apellidos son obligatorios.";
      if (v.length < 2) return "Escribe al menos 2 caracteres.";
      return "";
    }
    case "tipoDocumento": {
      if (!valor) return "Selecciona un tipo de documento.";
      return "";
    }
    case "numeroDocumento": {
      const v = (valor || "").trim();
      if (!v) return "El documento es obligatorio.";
      if (!/^\d{6,12}$/.test(v)) return "Solo números (6 a 12 dígitos).";
      return "";
    }
    case "telefono": {
      const v = (valor || "").trim();
      if (!v) return "El teléfono es obligatorio.";
      if (!/^\d{7,15}$/.test(v)) {
        return "Ingresa un teléfono válido (7-15 dígitos).";
      }
      return "";
    }
    case "ciudad": {
      const v = (valor || "").trim();
      if (!v) return "La ciudad es obligatoria.";
      return "";
    }
    case "rol": {
      if (!valor) return "Selecciona un rol.";
      return "";
    }
    case "aceptaTerminos": {
      if (!valor) return "Debes aceptar los Términos y Condiciones.";
      return "";
    }
    case "aceptaDatos": {
      if (!valor) return "Debes autorizar el Tratamiento de Datos.";
      return "";
    }
    default:
      return "";
  }
};

export default function ModalAgregarUsuario({ abierto, onCerrar, onUsuarioCreado }) {
  const [form, setForm] = useState(FORM_USUARIO_VACIO);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");

  if (!abierto) return null;

  const actualizarCampo = (campo, valor) => {
    const nuevoForm = { ...form, [campo]: valor };
    setForm(nuevoForm);
    setTocados((prev) => ({ ...prev, [campo]: true }));

    setErrores((prev) => {
      const actualizados = {
        ...prev,
        [campo]: validarCampo(campo, valor, nuevoForm),
      };
      if (campo === "contrasena" && tocados.confirmarClave) {
        actualizados.confirmarClave = validarCampo(
          "confirmarClave",
          nuevoForm.confirmarClave,
          nuevoForm
        );
      }
      return actualizados;
    });
  };

  const validarTodo = () => {
    const camposValidables = [
      "correo",
      "contrasena",
      "confirmarClave",
      "nombres",
      "apellidos",
      "tipoDocumento",
      "numeroDocumento",
      "telefono",
      "ciudad",
      "rol",
      "aceptaTerminos",
      "aceptaDatos",
    ];
    const nuevosErrores = {};
    const nuevosTocados = {};
    let hayError = false;

    for (const campo of camposValidables) {
      nuevosTocados[campo] = true;
      const msg = validarCampo(campo, form[campo], form);
      nuevosErrores[campo] = msg;
      if (msg) hayError = true;
    }

    setTocados(nuevosTocados);
    setErrores(nuevosErrores);
    return !hayError;
  };

  const cerrarConLimpieza = () => {
    setErrorServidor("");
    setErrores({});
    setTocados({});
    setForm(FORM_USUARIO_VACIO);
    onCerrar();
  };

  const claseControl = (campo, esSelect = false) => {
    const base = esSelect
      ? "form-select bg-dark text-light"
      : "form-control bg-dark text-light";
    if (!tocados[campo]) return `${base} border-secondary`;
    if (errores[campo]) return `${base} border-danger`;
    return `${base} border-success`;
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setErrorServidor("");

    if (!validarTodo()) {
      setErrorServidor("Revisa los campos marcados antes de guardar el usuario.");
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
          aceptaTerminos: Boolean(form.aceptaTerminos),
          aceptaDatos: Boolean(form.aceptaDatos),
          rol: form.rol,
          activo: Boolean(form.activo),
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorServidor(
          typeof data.detail === "string"
            ? data.detail
            : Array.isArray(data.detail)
              ? data.detail.map((d) => d.msg).join(", ")
              : "No se pudo crear el usuario."
        );
        return;
      }

      cerrarConLimpieza();
      if (typeof onUsuarioCreado === "function") {
        onUsuarioCreado(data);
      }
    } catch {
      setErrorServidor("Error de conexión con el servidor.");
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
            noValidate
            style={{ backgroundColor: "#1e2229", color: "#f8f9fa" }}
          >
            <div
              className="modal-body"
              style={{ backgroundColor: "#1e2229", color: "#f8f9fa" }}
            >
              {errorServidor && (
                <div className="alert alert-danger py-2" role="alert">
                  {errorServidor}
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
                    className={claseControl("correo")}
                    value={form.correo}
                    onChange={(e) => actualizarCampo("correo", e.target.value)}
                    onBlur={() => actualizarCampo("correo", form.correo)}
                    placeholder="correo@ejemplo.com"
                  />
                  {tocados.correo && errores.correo && (
                    <small className="text-danger d-block mt-1">
                      {errores.correo}
                    </small>
                  )}
                </div>

                {/* 2. Contraseña */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    2. Contraseña
                  </label>
                  <input
                    type="password"
                    className={claseControl("contrasena")}
                    value={form.contrasena}
                    onChange={(e) => actualizarCampo("contrasena", e.target.value)}
                    onBlur={() => actualizarCampo("contrasena", form.contrasena)}
                    placeholder="Mínimo 6 caracteres"
                  />
                  {tocados.contrasena && errores.contrasena && (
                    <small className="text-danger d-block mt-1">
                      {errores.contrasena}
                    </small>
                  )}
                </div>

                {/* 3. Confirmar contraseña */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    3. Confirmar contraseña
                  </label>
                  <input
                    type="password"
                    className={claseControl("confirmarClave")}
                    value={form.confirmarClave}
                    onChange={(e) => actualizarCampo("confirmarClave", e.target.value)}
                    onBlur={() => actualizarCampo("confirmarClave", form.confirmarClave)}
                    placeholder="Repite la contraseña"
                  />
                  {tocados.confirmarClave && errores.confirmarClave && (
                    <small className="text-danger d-block mt-1">
                      {errores.confirmarClave}
                    </small>
                  )}
                </div>

                {/* 4. Nombres */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    4. Nombres
                  </label>
                  <input
                    type="text"
                    className={claseControl("nombres")}
                    value={form.nombres}
                    onChange={(e) => actualizarCampo("nombres", e.target.value)}
                    onBlur={() => actualizarCampo("nombres", form.nombres)}
                    placeholder="Escribe los nombres"
                  />
                  {tocados.nombres && errores.nombres && (
                    <small className="text-danger d-block mt-1">
                      {errores.nombres}
                    </small>
                  )}
                </div>

                {/* 5. Apellidos */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    5. Apellidos
                  </label>
                  <input
                    type="text"
                    className={claseControl("apellidos")}
                    value={form.apellidos}
                    onChange={(e) => actualizarCampo("apellidos", e.target.value)}
                    onBlur={() => actualizarCampo("apellidos", form.apellidos)}
                    placeholder="Escribe los apellidos"
                  />
                  {tocados.apellidos && errores.apellidos && (
                    <small className="text-danger d-block mt-1">
                      {errores.apellidos}
                    </small>
                  )}
                </div>

                {/* 6. Tipo de documento */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    6. Tipo de documento
                  </label>
                  <select
                    className={claseControl("tipoDocumento", true)}
                    value={form.tipoDocumento}
                    onChange={(e) => actualizarCampo("tipoDocumento", e.target.value)}
                    onBlur={() => actualizarCampo("tipoDocumento", form.tipoDocumento)}
                  >
                    <option value="CC">Cédula de Ciudadanía (CC)</option>
                    <option value="TI">Tarjeta de Identidad (TI)</option>
                    <option value="CE">Cédula de Extranjería (CE)</option>
                    <option value="PAS">Pasaporte</option>
                  </select>
                  {tocados.tipoDocumento && errores.tipoDocumento && (
                    <small className="text-danger d-block mt-1">
                      {errores.tipoDocumento}
                    </small>
                  )}
                </div>

                {/* 7. Número de documento */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    7. Número de documento
                  </label>
                  <input
                    type="text"
                    className={claseControl("numeroDocumento")}
                    value={form.numeroDocumento}
                    onChange={(e) => actualizarCampo("numeroDocumento", e.target.value)}
                    onBlur={() => actualizarCampo("numeroDocumento", form.numeroDocumento)}
                    placeholder="N° de documento"
                  />
                  {tocados.numeroDocumento && errores.numeroDocumento && (
                    <small className="text-danger d-block mt-1">
                      {errores.numeroDocumento}
                    </small>
                  )}
                </div>

                {/* 8. Teléfono de contacto */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    8. Teléfono de contacto
                  </label>
                  <input
                    type="text"
                    className={claseControl("telefono")}
                    value={form.telefono}
                    onChange={(e) => actualizarCampo("telefono", e.target.value)}
                    onBlur={() => actualizarCampo("telefono", form.telefono)}
                    placeholder="Ingresa el teléfono"
                  />
                  {tocados.telefono && errores.telefono && (
                    <small className="text-danger d-block mt-1">
                      {errores.telefono}
                    </small>
                  )}
                </div>

                {/* 9. Ciudad */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    9. Ciudad
                  </label>
                  <input
                    type="text"
                    className={claseControl("ciudad")}
                    value={form.ciudad}
                    onChange={(e) => actualizarCampo("ciudad", e.target.value)}
                    onBlur={() => actualizarCampo("ciudad", form.ciudad)}
                    placeholder="Medellín"
                  />
                  {tocados.ciudad && errores.ciudad && (
                    <small className="text-danger d-block mt-1">
                      {errores.ciudad}
                    </small>
                  )}
                </div>

                {/* Rol del usuario */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold" style={{ color: "#f8f9fa" }}>
                    Rol
                  </label>
                  <select
                    className={claseControl("rol", true)}
                    value={form.rol}
                    onChange={(e) => actualizarCampo("rol", e.target.value)}
                    onBlur={() => actualizarCampo("rol", form.rol)}
                  >
                    <option value="cliente">Cliente</option>
                    <option value="empleado">Empleado</option>
                    <option value="administrador">Administrador</option>
                  </select>
                  {tocados.rol && errores.rol && (
                    <small className="text-danger d-block mt-1">
                      {errores.rol}
                    </small>
                  )}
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
                    {tocados.aceptaTerminos && errores.aceptaTerminos && (
                      <small className="text-danger d-block">
                        {errores.aceptaTerminos}
                      </small>
                    )}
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
                    {tocados.aceptaDatos && errores.aceptaDatos && (
                      <small className="text-danger d-block">
                        {errores.aceptaDatos}
                      </small>
                    )}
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