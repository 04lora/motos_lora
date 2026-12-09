export default function BotonWhatsapp({
  telefono = '573003543886',
  mensaje = 'Hola Motos Lora, quiero información sobre las motocicletas disponibles.',
}) {
  const numeroLimpio = String(telefono).replace(/\D/g, '');
  const urlWhatsapp = `https://wa.me/${numeroLimpio}?text=${encodeURIComponent(mensaje)}`;

  return (
    <a
      href={urlWhatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatear por WhatsApp con Motos Lora"
      title="Chatear por WhatsApp"
      className="btn btn-success rounded-circle d-flex align-items-center justify-content-center shadow-lg position-fixed"
      style={{
        width: '58px',
        height: '58px',
        bottom: '24px',
        right: '24px',
        zIndex: 1050,
        fontSize: '1.8rem',
      }}
    >
      <i className="bi bi-whatsapp"></i>
    </a>
  );
}