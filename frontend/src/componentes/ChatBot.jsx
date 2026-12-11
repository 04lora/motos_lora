import { useState, useEffect, useRef } from 'react';

const MAX_MENSAJE = 250;

const PALABRAS_MOTOS_LORA = [
  'moto',
  'motos',
  'motocicleta',
  'motocicletas',
  'catalogo',
  'catálogo',
  'precio',
  'precios',
  'cuanto',
  'cuánto',
  'vale',
  'valen',
  'costo',
  'cotizar',
  'cotizacion',
  'cotización',
  'servicio',
  'servicios',
  'mantenimiento',
  'peritaje',
  'taller',
  'asesoria',
  'asesoría',
  'envio',
  'envío',
  'envios',
  'envíos',
  'domicilio',
  'entrega',
  'medellin',
  'medellín',
  'antioquia',
  'departamento',
  'pago',
  'pagos',
  'pagar',
  'wompi',
  'tarjeta',
  'pedido',
  'pedidos',
  'orden',
  'ordenes',
  'órdenes',
  'carrito',
  'checkout',
  'comprar',
  'compra',
  'cuenta',
  'registro',
  'sesion',
  'sesión',
  'login',
  'contrasena',
  'contraseña',
  'clave',
  'recuperar',
  'horario',
  'horarios',
  'atienden',
  'abren',
  'cierran',
  'contacto',
  'contactar',
  'telefono',
  'teléfono',
  'correo',
  'email',
  'ubicacion',
  'ubicación',
  'direccion',
  'dirección',
  'motos lora',
  'lora',
  'yamaha',
  'honda',
  'nmax',
  'xre',
  'mt-09',
  'mt09',
  'xt',
  'ayuda',
];

const EJEMPLOS_FUERA_DE_TEMA = [
  'empanada',
  'empanadas',
  'arepa',
  'arepas',
  'pizza',
  'hamburguesa',
  'comida',
  'receta',
  'clima',
  'lluvia',
  'futbol',
  'fútbol',
  'partido',
  'pelicula',
  'película',
  'musica',
  'música',
  'cancion',
  'canción',
  'tarea',
  'matematicas',
  'matemáticas',
  'historia',
  'chiste',
];

const SALUDOS = ['hola', 'buenas', 'buenos dias', 'buenos días', 'buenas tardes', 'buenas noches', 'hey', 'que tal', 'qué tal'];

function normalizarTexto(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function esSaludoSimple(texto) {
  const limpio = normalizarTexto(texto).replace(/[!¡?¿.,]/g, '');
  return SALUDOS.includes(limpio);
}

function esTemaDeMotosLora(texto) {
  const limpio = normalizarTexto(texto);
  if (!limpio) return false;

  const tieneFueraDeTema = EJEMPLOS_FUERA_DE_TEMA.some((palabra) =>
    limpio.includes(normalizarTexto(palabra))
  );
  const tieneTemaTienda = PALABRAS_MOTOS_LORA.some((palabra) =>
    limpio.includes(normalizarTexto(palabra))
  );

  if (tieneFueraDeTema && !tieneTemaTienda) {
    return false;
  }

  return tieneTemaTienda;
}

function respuestaLocalInteligente(consulta) {
  const limpio = normalizarTexto(consulta);

  if (esSaludoSimple(consulta)) {
    return '¡Hola! Soy el asistente virtual de Motos Lora. Puedo ayudarte con información de motocicletas, precios, servicios técnicos, envíos, pagos, pedidos o tu cuenta.';
  }

  if (
    limpio.includes('horario') ||
    limpio.includes('atienden') ||
    limpio.includes('abren') ||
    limpio.includes('cierran')
  ) {
    return 'Atendemos de lunes a sábado de 8:00 a.m. a 6:00 p.m. en Medellín, Antioquia.';
  }

  if (
    limpio.includes('ubicacion') ||
    limpio.includes('direccion') ||
    limpio.includes('donde quedan') ||
    limpio.includes('dónde quedan')
  ) {
    return 'Estamos en Medellín, Antioquia, Colombia. También puedes escribirnos al correo contacto@motoslora.com o al teléfono +57 300 000 0000.';
  }

  if (
    limpio.includes('envio') ||
    limpio.includes('domicilio') ||
    limpio.includes('entrega')
  ) {
    return 'En Medellín y Antioquia no tiene costo adicional para la ciudad principal, y para otros departamentos el valor de envío/logística se calcula en el checkout según el destino.';
  }

  if (
    limpio.includes('contrasena') ||
    limpio.includes('clave') ||
    limpio.includes('recuperar')
  ) {
    return 'Si olvidaste tu contraseña, ve a "Iniciar Sesión" y haz clic en "¿Olvidaste tu contraseña?" para generar tu código de recuperación y actualizarla.';
  }

  return null;
}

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
        '¡Hola! Soy el asistente virtual de Motos Lora. Pregúntame sobre motocicletas, precios, servicios, envíos, pagos, horarios o tus pedidos.',
    },
  ]);

  const siguienteId = (prefijo) => {
    contadorId.current += 1;
    return `${prefijo}-${contadorId.current}`;
  };

  useEffect(() => {
    let activo = true;
    const apiBase =
      import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com';

    fetch(apiBase + '/chatbot/faq')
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
    )
      .trim()
      .slice(0, MAX_MENSAJE);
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
      if (!esTemaDeMotosLora(consulta) && !esSaludoSimple(consulta)) {
        setMensajes((prev) => [
          ...prev,
          {
            id: siguienteId('b'),
            autor: 'bot',
            texto:
              'Solo puedo ayudarte con temas de Motos Lora (motocicletas, precios, servicios, envíos, pagos, pedidos, horarios o tu cuenta). ¿En qué te puedo apoyar respecto a la tienda?',
          },
        ]);
        return;
      }

      const respuestaRapida = respuestaLocalInteligente(consulta);
      if (respuestaRapida) {
        setMensajes((prev) => [
          ...prev,
          { id: siguienteId('b'), autor: 'bot', texto: respuestaRapida },
        ]);
        return;
      }

      const apiBase =
        import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com';

      const resp = await fetch(apiBase + '/chatbot/consulta', {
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
        'Puedo orientarte sobre catálogo de motos, precios, servicios técnicos, envíos, pagos o el estado de tus pedidos en Motos Lora.';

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
              maxLength={MAX_MENSAJE}
              className="form-control form-control-sm"
              placeholder="Escribe tu pregunta..."
              value={entrada}
              onChange={(e) =>
                setEntrada(e.target.value.slice(0, MAX_MENSAJE))
              }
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