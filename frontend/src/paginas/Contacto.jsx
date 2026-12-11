import { useState } from 'react';

const LIMITES = {
  nombre: 30,
  correo: 40,
  moto: 40,
  mensaje: 1000,
};

export default function Contacto() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [moto, setMoto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setEnviado(false);
    setErrorMsg('');

    try {
      const resp = await fetch(
        (import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com') +
          '/contacto/',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: nombre.trim(),
            correo: correo.trim(),
            moto: moto.trim(),
            mensaje: mensaje.trim(),
          }),
        }
      );

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorMsg(data.detail || 'No se pudo enviar el mensaje.');
        return;
      }

      setEnviado(true);
      setNombre('');
      setCorreo('');
      setMoto('');
      setMensaje('');
    } catch {
      setErrorMsg('Error de conexión con el servidor.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container py-5">
      <div className="text-center mb-5">
        <h2 className="titulo">Contáctanos</h2>
        <p>Escríbenos para cotizar tu moto, resolver dudas o pedir asesoría.</p>
      </div>

      <div className="row g-4 align-items-stretch">
        <div className="col-lg-5">
          <div className="contacto-info h-100">
            <h3>Información de Contacto</h3>
            <p>
              <i className="bi bi-geo-alt-fill"></i> Medellín, Antioquia, Colombia
            </p>
            <p>
              <i className="bi bi-telephone-fill"></i> +57 300 000 0000
            </p>
            <p>
              <i className="bi bi-envelope-fill"></i> contacto@motoslora.com
            </p>
            <p>
              <i className="bi bi-clock-fill"></i> Lunes a Sábado: 8:00 a.m. - 6:00 p.m.
            </p>
          </div>
        </div>

        <div className="col-lg-7">
          <form onSubmit={manejarEnvio}>
            {enviado && (
              <div className="alert alert-success" role="alert">
                ¡Mensaje enviado con éxito! Pronto nos pondremos en contacto contigo.
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-danger" role="alert">
                {errorMsg}
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="nombre" className="form-label fw-semibold">
                Nombre completo
              </label>
              <input
                id="nombre"
                type="text"
                maxLength={LIMITES.nombre}
                className="form-control"
                placeholder="Escribe tu nombre"
                value={nombre}
                onChange={(e) =>
                  setNombre(e.target.value.slice(0, LIMITES.nombre))
                }
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="correo" className="form-label fw-semibold">
                Correo electrónico
              </label>
              <input
                id="correo"
                type="email"
                maxLength={LIMITES.correo}
                className="form-control"
                placeholder="correo@ejemplo.com"
                value={correo}
                onChange={(e) =>
                  setCorreo(e.target.value.slice(0, LIMITES.correo))
                }
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="moto" className="form-label fw-semibold">
                Moto de interés
              </label>
              <input
                id="moto"
                type="text"
                maxLength={LIMITES.moto}
                className="form-control"
                placeholder="Ej. Yamaha MT-09, Honda XRE 300, Nmax 155..."
                value={moto}
                onChange={(e) => setMoto(e.target.value.slice(0, LIMITES.moto))}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="mensaje" className="form-label fw-semibold">
                Mensaje
              </label>
              <textarea
                id="mensaje"
                rows="4"
                maxLength={LIMITES.mensaje}
                className="form-control"
                placeholder="Cuéntanos qué necesitas..."
                value={mensaje}
                onChange={(e) =>
                  setMensaje(e.target.value.slice(0, LIMITES.mensaje))
                }
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn btn-danger btn-lg px-4"
              disabled={enviando}
            >
              {enviando ? 'Enviando...' : 'Enviar mensaje'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}