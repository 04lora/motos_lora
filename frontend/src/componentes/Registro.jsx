import { useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://motos-lora.onrender.com"
).replace(/\/+$/, "");

const LIMITES = {
  nombres: 30,
  apellidos: 30,
  tipoDocumento: 10,
  numeroDocumento: 12,
  telefono: 15,
  ciudad: 30,
  correo: 40,
  contrasena: 50,
  confirmarClave: 50,
};

const FORM_REGISTRO_VACIO = {
  correo: "",
  contrasena: "",
  confirmarClave: "",
  nombres: "",
  apellidos: "",
  tipoDocumento: "CC",
  numeroDocumento: "",
  telefono: "",
  ciudad: "Medellín",
  aceptaTerminos: false,
  aceptaDatos: false,
};

function validarCampoIndividual(campo, valor, formActual) {
  const texto = typeof valor === "string" ? valor.trim() : valor;

  switch (campo) {
    case "nombres":
      if (!texto) return "Los nombres son obligatorios.";
      if (texto.length < 2) return "Mínimo 2 caracteres.";
      if (texto.length > LIMITES.nombres) {
        return `Máximo ${LIMITES.nombres} caracteres.`;
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(texto)) {
        return "Solo se permiten letras y espacios.";
      }
      return "";

    case "apellidos":
      if (!texto) return "Los apellidos son obligatorios.";
      if (texto.length < 2) return "Mínimo 2 caracteres.";
      if (texto.length > LIMITES.apellidos) {
        return `Máximo ${LIMITES.apellidos} caracteres.`;
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(texto)) {
        return "Solo se permiten letras y espacios.";
      }
      return "";

    case "tipoDocumento":
      if (!texto) return "Selecciona un tipo de documento.";
      if (String(texto).length > LIMITES.tipoDocumento) {
        return `Máximo ${LIMITES.tipoDocumento} caracteres.`;
      }
      return "";

    case "numeroDocumento":
      if (!texto) return "El documento es obligatorio.";
      if (texto.length > LIMITES.numeroDocumento) {
        return `Máximo ${LIMITES.numeroDocumento} caracteres.`;
      }
      if (!/^\d{6,12}$/.test(texto)) {
        return "Debe contener entre 6 y 12 números.";
      }
      return "";

    case "telefono":
      if (!texto) return "El teléfono es obligatorio.";
      if (texto.length > LIMITES.telefono) {
        return `Máximo ${LIMITES.telefono} caracteres.`;
      }
      if (!/^\d{7,15}$/.test(texto)) {
        return "Debe contener entre 7 y 15 números.";
      }
      return "";

    case "ciudad":
      if (!texto) return "La ciudad es obligatoria.";
      if (texto.length < 2) return "Ingresa una ciudad válida.";
      if (texto.length > LIMITES.ciudad) {
        return `Máximo ${LIMITES.ciudad} caracteres.`;
      }
      return "";

    case "correo":
      if (!texto) return "El correo es obligatorio.";
      if (texto.length > LIMITES.correo) {
        return `Máximo ${LIMITES.correo} caracteres.`;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
        return "Formato de correo inválido (ej: usuario@dominio.com).";
      }
      return "";

    case "contrasena":
      if (!valor) return "La contraseña es obligatoria.";
      if (valor.length < 6) return "Debe tener al menos 6 caracteres.";
      if (valor.length > LIMITES.contrasena) {
        return `Máximo ${LIMITES.contrasena} caracteres.`;
      }
      return "";

    case "confirmarClave":
      if (!valor) return "Confirma tu contraseña.";
      if (valor.length > LIMITES.confirmarClave) {
        return `Máximo ${LIMITES.confirmarClave} caracteres.`;
      }
      if (valor !== formActual.contrasena) {
        return "Las contraseñas no coinciden.";
      }
      return "";

    case "aceptaTerminos":
      return valor ? "" : "Debes aceptar los Términos y Condiciones.";

    case "aceptaDatos":
      return valor ? "" : "Debes autorizar el Tratamiento de Datos.";

    default:
      return "";
  }
}

function ContadorCaracteres({ actual, maximo }) {
  if (!maximo) return null;
  const longitud = String(actual || "").length;
  const cercaDelLimite = longitud >= maximo;

  return (
    <div className="d-flex justify-content-end mt-1">
      <small
        className={cercaDelLimite ? "text-danger fw-semibold" : "text-muted"}
        style={{ fontSize: "0.75rem" }}
      >
        {longitud}/{maximo}
      </small>
    </div>
  );
}

export default function Registro({ onRegistroExitoso, onVolverLogin, setVista }) {
  const [form, setForm] = useState(FORM_REGISTRO_VACIO);
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");

  const irALogin = () => {
    if (typeof onVolverLogin === "function") {
      onVolverLogin();
      return;
    }
    if (typeof setVista === "function") {
      setVista("login");
      window.scrollTo(0, 0);
    }
  };

  const actualizarCampo = (campo, valor) => {
    const limite = LIMITES[campo];
    const valorAcotado =
      typeof valor === "string" && limite ? valor.slice(0, limite) : valor;
    const nuevoForm = { ...form, [campo]: valorAcotado };
    setForm(nuevoForm);
    setTocados((prev) => ({ ...prev, [campo]: true }));

    const msgError = validarCampoIndividual(campo, valorAcotado, nuevoForm);
    setErrores((prev) => {
      const actualizados = { ...prev, [campo]: msgError };
      if (campo === "contrasena" && tocados.confirmarClave) {
        actualizados.confirmarClave = validarCampoIndividual(
          "confirmarClave",
          nuevoForm.confirmarClave,
          nuevoForm
        );
      }
      return actualizados;
    });
  };

  const marcarTocado = (campo) => {
    setTocados((prev) => ({ ...prev, [campo]: true }));
    const msgError = validarCampoIndividual(campo, form[campo], form);
    setErrores((prev) => ({ ...prev, [campo]: msgError }));
  };

  const claseInput = (campo) => {
    if (!tocados[campo]) return "form-control";
    return errores[campo] ? "form-control is-invalid" : "form-control is-valid";
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setErrorServidor("");

    const nuevosTocados = {};
    const nuevosErrores = {};
    let hayErrores = false;

    Object.keys(FORM_REGISTRO_VACIO).forEach((campo) => {
      nuevosTocados[campo] = true;
      const err = validarCampoIndividual(campo, form[campo], form);
      nuevosErrores[campo] = err;
      if (err) hayErrores = true;
    });

    setTocados(nuevosTocados);
    setErrores(nuevosErrores);

    if (hayErrores) {
      setErrorServidor("Por favor corrige los campos marcados en rojo.");
      return;
    }

    setEnviando(true);
    try {
      const nombresLimpios = form.nombres.trim().slice(0, LIMITES.nombres);
      const apellidosLimpios = form.apellidos.trim().slice(0, LIMITES.apellidos);
      const nombreCompleto = `${nombresLimpios} ${apellidosLimpios}`
        .trim()
        .slice(0, 150);

      const resp = await fetch(`${API_URL}/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: form.correo.trim().toLowerCase().slice(0, LIMITES.correo),
          contrasena: form.contrasena.slice(0, LIMITES.contrasena),
          confirmarClave: form.confirmarClave.slice(0, LIMITES.confirmarClave),
          password: form.contrasena.slice(0, LIMITES.contrasena),
          nombres: nombresLimpios,
          apellidos: apellidosLimpios,
          nombre: nombreCompleto,
          tipoDocumento: form.tipoDocumento.slice(0, LIMITES.tipoDocumento),
          tipo_documento: form.tipoDocumento.slice(0, LIMITES.tipoDocumento),
          numeroDocumento: form.numeroDocumento
            .trim()
            .slice(0, LIMITES.numeroDocumento),
          numero_documento: form.numeroDocumento
            .trim()
            .slice(0, LIMITES.numeroDocumento),
          telefono: form.telefono.trim().slice(0, LIMITES.telefono),
          ciudad: form.ciudad.trim().slice(0, LIMITES.ciudad),
          aceptaTerminos: form.aceptaTerminos,
          aceptaDatos: form.aceptaDatos,
          rol: "cliente",
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorServidor(
          typeof data.detail === "string"
            ? data.detail
            : Array.isArray(data.detail)
              ? data.detail.map((d) => d.msg).join(", ")
              : "No se pudo completar el registro."
        );
        return;
      }

      setForm(FORM_REGISTRO_VACIO);
      setTocados({});
      setErrores({});

      if (typeof onRegistroExitoso === "function") {
        onRegistroExitoso(data);
      } else {
        irALogin();
      }
    } catch {
      setErrorServidor("Error de conexión con el servidor.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-7">
          <div className="card shadow border rounded-4 p-4 bg-white text-dark">
            <div className="text-center mb-4">
              <i className="bi bi-person-plus-fill fs-1 text-danger"></i>
              <h3 className="fw-bold mt-2">Crear una cuenta nueva</h3>
              <p className="text-muted small mb-0">
                Regístrate para comprar y gestionar tus pedidos
              </p>
            </div>

            {errorServidor && (
              <div className="alert alert-danger py-2" role="alert">
                {errorServidor}
              </div>
            )}

            <form onSubmit={manejarEnvio} noValidate>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Nombres</label>
                  <input
                    type="text"
                    className={claseInput("nombres")}
                    value={form.nombres}
                    maxLength={LIMITES.nombres}
                    onChange={(e) => actualizarCampo("nombres", e.target.value)}
                    onBlur={() => marcarTocado("nombres")}
                    placeholder="Tus nombres"
                  />
                  <ContadorCaracteres
                    actual={form.nombres}
                    maximo={LIMITES.nombres}
                  />
                  {tocados.nombres && errores.nombres && (
                    <div className="invalid-feedback d-block">
                      {errores.nombres}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Apellidos</label>
                  <input
                    type="text"
                    className={claseInput("apellidos")}
                    value={form.apellidos}
                    maxLength={LIMITES.apellidos}
                    onChange={(e) =>
                      actualizarCampo("apellidos", e.target.value)
                    }
                    onBlur={() => marcarTocado("apellidos")}
                    placeholder="Tus apellidos"
                  />
                  <ContadorCaracteres
                    actual={form.apellidos}
                    maximo={LIMITES.apellidos}
                  />
                  {tocados.apellidos && errores.apellidos && (
                    <div className="invalid-feedback d-block">
                      {errores.apellidos}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Tipo de documento
                  </label>
                  <select
                    className="form-select"
                    value={form.tipoDocumento}
                    onChange={(e) =>
                      actualizarCampo("tipoDocumento", e.target.value)
                    }
                    onBlur={() => marcarTocado("tipoDocumento")}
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
                    className={claseInput("numeroDocumento")}
                    value={form.numeroDocumento}
                    onChange={(e) =>
                      actualizarCampo(
                        "numeroDocumento",
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    onBlur={() => marcarTocado("numeroDocumento")}
                    placeholder="Ej: 1020304050"
                    maxLength={LIMITES.numeroDocumento}
                  />
                  <ContadorCaracteres
                    actual={form.numeroDocumento}
                    maximo={LIMITES.numeroDocumento}
                  />
                  {tocados.numeroDocumento && errores.numeroDocumento && (
                    <div className="invalid-feedback d-block">
                      {errores.numeroDocumento}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Teléfono</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={claseInput("telefono")}
                    value={form.telefono}
                    onChange={(e) =>
                      actualizarCampo(
                        "telefono",
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                    onBlur={() => marcarTocado("telefono")}
                    placeholder="Ej: 3001234567"
                    maxLength={LIMITES.telefono}
                  />
                  <ContadorCaracteres
                    actual={form.telefono}
                    maximo={LIMITES.telefono}
                  />
                  {tocados.telefono && errores.telefono && (
                    <div className="invalid-feedback d-block">
                      {errores.telefono}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Ciudad</label>
                  <input
                    type="text"
                    className={claseInput("ciudad")}
                    value={form.ciudad}
                    maxLength={LIMITES.ciudad}
                    onChange={(e) => actualizarCampo("ciudad", e.target.value)}
                    onBlur={() => marcarTocado("ciudad")}
                    placeholder="Medellín"
                  />
                  <ContadorCaracteres
                    actual={form.ciudad}
                    maximo={LIMITES.ciudad}
                  />
                  {tocados.ciudad && errores.ciudad && (
                    <div className="invalid-feedback d-block">
                      {errores.ciudad}
                    </div>
                  )}
                </div>

                <div className="col-12">
                  <label className="form-label fw-semibold">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    className={claseInput("correo")}
                    value={form.correo}
                    maxLength={LIMITES.correo}
                    onChange={(e) => actualizarCampo("correo", e.target.value)}
                    onBlur={() => marcarTocado("correo")}
                    placeholder="correo@ejemplo.com"
                  />
                  <ContadorCaracteres
                    actual={form.correo}
                    maximo={LIMITES.correo}
                  />
                  {tocados.correo && errores.correo && (
                    <div className="invalid-feedback d-block">
                      {errores.correo}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Contraseña</label>
                  <input
                    type="password"
                    className={claseInput("contrasena")}
                    value={form.contrasena}
                    maxLength={LIMITES.contrasena}
                    onChange={(e) =>
                      actualizarCampo("contrasena", e.target.value)
                    }
                    onBlur={() => marcarTocado("contrasena")}
                    placeholder="Mínimo 6 caracteres"
                  />
                  <ContadorCaracteres
                    actual={form.contrasena}
                    maximo={LIMITES.contrasena}
                  />
                  {tocados.contrasena && errores.contrasena && (
                    <div className="invalid-feedback d-block">
                      {errores.contrasena}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">
                    Confirmar contraseña
                  </label>
                  <input
                    type="password"
                    className={claseInput("confirmarClave")}
                    value={form.confirmarClave}
                    maxLength={LIMITES.confirmarClave}
                    onChange={(e) =>
                      actualizarCampo("confirmarClave", e.target.value)
                    }
                    onBlur={() => marcarTocado("confirmarClave")}
                    placeholder="Repite la contraseña"
                  />
                  <ContadorCaracteres
                    actual={form.confirmarClave}
                    maximo={LIMITES.confirmarClave}
                  />
                  {tocados.confirmarClave && errores.confirmarClave && (
                    <div className="invalid-feedback d-block">
                      {errores.confirmarClave}
                    </div>
                  )}
                </div>

                <div className="col-12 pt-1">
                  <div className="form-check mb-2">
                    <input
                      id="reg-terminos"
                      type="checkbox"
                      className={`form-check-input ${
                        tocados.aceptaTerminos && errores.aceptaTerminos
                          ? "is-invalid"
                          : ""
                      }`}
                      checked={form.aceptaTerminos}
                      onChange={(e) =>
                        actualizarCampo("aceptaTerminos", e.target.checked)
                      }
                    />
                    <label
                      htmlFor="reg-terminos"
                      className="form-check-label small"
                    >
                      Acepto los Términos y Condiciones.
                    </label>
                    {tocados.aceptaTerminos && errores.aceptaTerminos && (
                      <div className="invalid-feedback d-block">
                        {errores.aceptaTerminos}
                      </div>
                    )}
                  </div>

                  <div className="form-check">
                    <input
                      id="reg-datos"
                      type="checkbox"
                      className={`form-check-input ${
                        tocados.aceptaDatos && errores.aceptaDatos
                          ? "is-invalid"
                          : ""
                      }`}
                      checked={form.aceptaDatos}
                      onChange={(e) =>
                        actualizarCampo("aceptaDatos", e.target.checked)
                      }
                    />
                    <label
                      htmlFor="reg-datos"
                      className="form-check-label small"
                    >
                      Autorizo el Tratamiento de Datos Personales.
                    </label>
                    {tocados.aceptaDatos && errores.aceptaDatos && (
                      <div className="invalid-feedback d-block">
                        {errores.aceptaDatos}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="d-grid gap-2 mt-4">
                <button
                  type="submit"
                  className="btn btn-danger fw-semibold"
                  disabled={enviando}
                >
                  {enviando ? "Creando cuenta..." : "Crear cuenta"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={irALogin}
                >
                  Ya tengo una cuenta — Iniciar sesión
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}