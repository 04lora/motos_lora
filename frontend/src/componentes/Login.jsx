import { useState } from "react";

export default function Login({
  onLoginExitoso,
  onAbrirRegistro,
  onAbrirRecuperar,
}) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [recordarme, setRecordarme] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const manejarLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setCargando(true);

    try {
      const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: correo.trim(),
          contrasena,
        }),
      });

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
              <div className="alert alert-danger" role="alert">
                {errorMsg}
              </div>
            )}

            <form onSubmit={manejarLogin}>
              <div className="mb-3">
                <label htmlFor="loginCorreo" className="form-label fw-semibold">
                  Correo electrónico
                </label>
                <input
                  id="loginCorreo"
                  type="email"
                  className="form-control"
                  placeholder="Ingresa tu correo"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="loginClave" className="form-label fw-semibold">
                  Contraseña
                </label>
                <input
                  id="loginClave"
                  type="password"
                  className="form-control"
                  placeholder="Ingresa tu contraseña"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  required
                />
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
                  <label htmlFor="recordarmeCheck" className="form-check-label small">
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