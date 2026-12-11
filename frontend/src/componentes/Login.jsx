import { useState } from "react";

const MAX_CORREO = 40;
const MAX_CONTRASENA = 50;

function validarCampoLogin(campo, valor) {
  if (campo === "correo") {
    const limpio = valor.trim();
    if (!limpio) return "El correo electrónico es obligatorio.";
    if (limpio.length > MAX_CORREO) {
      return `El correo no puede superar los ${MAX_CORREO} caracteres.`;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      return "Ingresa un correo válido (ej: usuario@dominio.com).";
    }
    return "";
  }

  if (campo === "contrasena") {
    if (!valor) return "La contraseña es obligatoria.";
    if (valor.length < 6) {
      return "La contraseña debe tener al menos 6 caracteres.";
    }
    if (valor.length > MAX_CONTRASENA) {
      return `La contraseña no puede superar los ${MAX_CONTRASENA} caracteres.`;
    }
    return "";
  }

  return "";
}

export default function Login({
  onLoginExitoso,
  onAbrirRegistro,
  onAbrirRecuperar,
}) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [recordarme, setRecordarme] = useState(false);
  const [errores, setErrores] = useState({ correo: "", contrasena: "" });
  const [tocados, setTocados] = useState({ correo: false, contrasena: false });
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const manejarCambioCorreo = (e) => {
    const valor = e.target.value.slice(0, MAX_CORREO);
    setCorreo(valor);
    setTocados((prev) => ({ ...prev, correo: true }));
    setErrores((prev) => ({
      ...prev,
      correo: validarCampoLogin("correo", valor),
    }));
  };

  const manejarCambioContrasena = (e) => {
    const valor = e.target.value.slice(0, MAX_CONTRASENA);
    setContrasena(valor);
    setTocados((prev) => ({ ...prev, contrasena: true }));
    setErrores((prev) => ({
      ...prev,
      contrasena: validarCampoLogin("contrasena", valor),
    }));
  };

  const marcarTocado = (campo) => {
    setTocados((prev) => ({ ...prev, [campo]: true }));
    const valorActual = campo === "correo" ? correo : contrasena;
    setErrores((prev) => ({
      ...prev,
      [campo]: validarCampoLogin(campo, valorActual),
    }));
  };

  const claseInput = (campo) => {
    if (!tocados[campo]) return "form-control";
    return errores[campo] ? "form-control is-invalid" : "form-control is-valid";
  };

  const manejarLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const errCorreo = validarCampoLogin("correo", correo);
    const errContrasena = validarCampoLogin("contrasena", contrasena);

    setTocados({ correo: true, contrasena: true });
    setErrores({ correo: errCorreo, contrasena: errContrasena });

    if (errCorreo || errContrasena) {
      setErrorMsg("Por favor corrige los campos marcados antes de ingresar.");
      return;
    }

    setCargando(true);

    try {
      const resp = await fetch(
        (import.meta.env.VITE_API_URL || "https://motos-lora.onrender.com") +
          "/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            correo: correo.trim().toLowerCase(),
            contrasena,
          }),
        }
      );

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorMsg(
          typeof data.detail === "string"
            ? data.detail
            : "Revisa el correo y la contraseña ingresados."
        );
        return;
      }

      if (typeof onLoginExitoso === "function") {
        onLoginExitoso(data, recordarme);
      }
    } catch {
      setErrorMsg("Error de conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow border rounded-4 p-4 bg-white text-dark">
            <div className="text-center mb-4">
              <i className="bi bi-person-circle fs-1 text-danger"></i>
              <h3 className="fw-bold mt-2">Iniciar Sesión</h3>
              <p className="text-muted small mb-0">
                Accede a tu cuenta de Motos Lora
              </p>
            </div>

            {errorMsg && (
              <div className="alert alert-danger py-2" role="alert">
                {errorMsg}
              </div>
            )}

            <form onSubmit={manejarLogin} noValidate>
              <div className="mb-3">
                <label htmlFor="loginCorreo" className="form-label fw-semibold">
                  Correo electrónico
                </label>
                <input
                  id="loginCorreo"
                  type="email"
                  className={claseInput("correo")}
                  placeholder="Ingresa tu correo"
                  maxLength={MAX_CORREO}
                  value={correo}
                  onChange={manejarCambioCorreo}
                  onBlur={() => marcarTocado("correo")}
                />
                {tocados.correo && errores.correo && (
                  <div className="invalid-feedback">{errores.correo}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="loginClave" className="form-label fw-semibold">
                  Contraseña
                </label>
                <input
                  id="loginClave"
                  type="password"
                  className={claseInput("contrasena")}
                  placeholder="Ingresa tu contraseña"
                  maxLength={MAX_CONTRASENA}
                  value={contrasena}
                  onChange={manejarCambioContrasena}
                  onBlur={() => marcarTocado("contrasena")}
                />
                {tocados.contrasena && errores.contrasena && (
                  <div className="invalid-feedback">{errores.contrasena}</div>
                )}
              </div>

              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="form-check">
                  <input
                    id="recordarmeCheck"
                    type="checkbox"
                    className="form-check-input"
                    checked={recordarme}
                    onChange={(e) => setRecordarme(e.target.checked)}
                  />
                  <label
                    htmlFor="recordarmeCheck"
                    className="form-check-label small"
                  >
                    Recordarme
                  </label>
                </div>

                <button
                  type="button"
                  className="btn btn-link p-0 small text-decoration-none fw-semibold text-danger"
                  onClick={onAbrirRecuperar}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              <div className="d-grid gap-2">
                <button
                  type="submit"
                  className="btn btn-danger fw-semibold"
                  disabled={cargando}
                >
                  {cargando ? "Ingresando..." : "Ingresar"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={onAbrirRegistro}
                >
                  Crear una cuenta nueva
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}