import { useState, useEffect, useRef } from 'react';

export default function ChatBot({ usuario }) {
  const [abierto, setAbierto] = useState(false);
  const [entrada, setEntrada] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [faqs, setFaqs] = useState([]);
  const contadorId = useRef(1);
  const [mensajes, setMensajes] = useState([
    {
      id: 'bienvenida',
      autor: 'bot',
      texto:
        '¡Hola! Soy el asistente virtual de Motos Lora. Pregúntame sobre catálogo, precios, servicios, horarios, pagos o el estado de tus pedidos.',
    },
  ]);

  const siguienteId = (prefijo) => {
    contadorId.current += 1;
    return `${prefijo}-${contadorId.current}`;
  };

  useEffect(() => {
    let activo = true;
    fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/chatbot/faq')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (activo && Array.isArray(data?.preguntas_frecuentes)) {
          setFaqs(data.preguntas_frecuentes);
        }
      })
      .catch(() => {});

    return () => {
      activo = false;
    };
  }, []);

  const enviarMensaje = async (textoDirecto) => {
    const consulta = (
      typeof textoDirecto === 'string' ? textoDirecto : entrada
    ).trim();
    if (!consulta || enviando) return;

    const msgUsuario = {
      id: siguienteId('u'),
      autor: 'usuario',
      texto: consulta,
    };

    setMensajes((prev) => [...prev, msgUsuario]);
    if (typeof textoDirecto !== 'string') {
      setEntrada('');
    }
    setEnviando(true);

    try {
      const resp = await fetch((import.meta.env.VITE_API_URL || "http://127.0.0.1:8000") + '/chatbot/consulta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje: consulta,
          usuario_id: usuario?.id || null,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      const respuestaTexto =
        data.respuesta ||
        'Estoy aquí para ayudarte con información sobre Motos Lora.';

      setMensajes((prev) => [
        ...prev,
        { id: siguienteId('b'), autor: 'bot', texto: respuestaTexto },
      ]);
    } catch {
      setMensajes((prev) => [
        ...prev,
        {
          id: siguienteId('err'),
          autor: 'bot',
          texto:
            'No pude conectar con el asistente en este momento. Intenta de nuevo.',
        },
      ]);
    } finally {
      setEnviando(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    enviarMensaje();
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '86px',
        right: '24px',
        zIndex: 1050,
      }}
    >
      {abierto && (
        <div
          className="card shadow-lg border-0 rounded-4 mb-3 overflow-hidden"
          style={{ width: '340px', maxWidth: '92vw' }}
        >
          <div className="bg-danger text-white p-3 d-flex justify-content-between align-items-center">
            <div>
              <div className="fw-bold small">Asistente Motos Lora</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>
                Consultas rápidas y FAQ
              </div>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="Cerrar chat"
              onClick={() => setAbierto(false)}
            ></button>
          </div>

          <div
            className="p-3 bg-light"
            style={{ maxHeight: '280px', overflowY: 'auto' }}
          >
            {mensajes.map((m) => (
              <div
                key={m.id}
                className={`mb-2 d-flex ${
                  m.autor === 'usuario'
                    ? 'justify-content-end'
                    : 'justify-content-start'
                }`}
              >
                <div
                  className={`px-3 py-2 rounded-3 small ${
                    m.autor === 'usuario'
                      ? 'bg-dark text-white'
                      : 'bg-white text-dark border'
                  }`}
                  style={{ maxWidth: '85%' }}
                >
                  {m.texto}
                </div>
              </div>
            ))}

            {faqs.length > 0 && mensajes.length <= 2 && (
              <div className="mt-2">
                <div
                  className="text-muted mb-1"
                  style={{ fontSize: '0.75rem' }}
                >
                  Preguntas frecuentes:
                </div>
                <div className="d-flex flex-wrap gap-1">
                  {faqs.map((item) => (
                    <button
                      key={item.pregunta}
                      type="button"
                      className="btn btn-outline-secondary btn-sm text-start"
                      style={{ fontSize: '0.72rem' }}
                      onClick={() => enviarMensaje(item.pregunta)}
                    >
                      {item.pregunta}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-2 bg-white border-top d-flex gap-2"
          >
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Escribe tu pregunta..."
              value={entrada}
              onChange={(e) => setEntrada(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-danger btn-sm fw-bold px-3"
              disabled={enviando}
            >
              {enviando ? '...' : 'Enviar'}
            </button>
          </form>
        </div>
      )}

      <div className="text-end">
        <button
          type="button"
          className="btn btn-dark rounded-pill shadow px-3 py-2 fw-semibold"
          onClick={() => setAbierto((prev) => !prev)}
        >
          {abierto ? 'Cerrar chat' : 'Asistente'}
        </button>
      </div>
    </div>
  );
}