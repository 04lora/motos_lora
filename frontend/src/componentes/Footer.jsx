export default function Footer({ setVista }) {
  const irA = (nuevaVista) => (e) => {
    e.preventDefault();
    setVista(nuevaVista);
    window.scrollTo(0, 0);
  };

  return (
    <footer className="bg-dark text-light pt-5 pb-3">
      <div className="container">
        <div className="row">
          <div className="col-md-4 mb-4">
            <h4 className="text-danger fw-bold">Motos Lora</h4>
            <p>
              Somos una empresa dedicada a la venta de motocicletas de
              las mejores marcas, ofreciendo calidad, confianza y el
              mejor servicio para nuestros clientes.
            </p>
          </div>

          <div className="col-md-4 mb-4">
            <h4>Enlaces</h4>
            <ul className="list-unstyled">
              <li>
                <a href="#inicio" className="footer-link" onClick={irA('inicio')}>
                  Inicio
                </a>
              </li>
              <li>
                <a href="#nosotros" className="footer-link" onClick={irA('nosotros')}>
                  Nosotros
                </a>
              </li>
              <li>
                <a href="#contacto" className="footer-link" onClick={irA('contacto')}>
                  Contacto
                </a>
              </li>
            </ul>
          </div>

          <div className="col-md-4 mb-4">
            <h4>Síguenos</h4>
            <a href="#inicio" className="red-social" onClick={irA('inicio')}>
              <i className="bi bi-facebook"></i>
            </a>
            <a href="#inicio" className="red-social" onClick={irA('inicio')}>
              <i className="bi bi-instagram"></i>
            </a>
            <a href="#contacto" className="red-social" onClick={irA('contacto')}>
              <i className="bi bi-whatsapp"></i>
            </a>
            <a href="#inicio" className="red-social" onClick={irA('inicio')}>
              <i className="bi bi-youtube"></i>
            </a>
          </div>
        </div>

        <hr className="border-secondary" />

        <div className="text-center">
          <p className="mb-0">© 2026 Motos Lora | Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}