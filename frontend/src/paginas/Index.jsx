import Carousel from '../componentes/Carousel';
import xt660r from '../assets/images/xt660r.png';
import mt09 from '../assets/images/mt09.png';
import nmax155 from '../assets/images/Nmax155.png';
import xre300 from '../assets/images/xre300.png';
import r15 from '../assets/images/r15.png';

export default function Index({ setVista }) {
  const irACatalogo = (e) => {
    e.preventDefault();
    if (setVista) {
      setVista('productos');
      window.scrollTo(0, 0);
    }
  };

  const irAContacto = (e) => {
    e.preventDefault();
    if (setVista) {
      setVista('contacto');
      window.scrollTo(0, 0);
    }
  };

  return (
    <main id="inicio">
      <Carousel />

      {/* BIENVENIDA */}
      <section className="container py-5">
        <div className="row align-items-center">
          <div className="col-lg-6">
            <h2 className="titulo">Bienvenido a Motos Lora</h2>
            <hr />
            <p>
              Somos una empresa especializada en la venta de motocicletas de las
              mejores marcas. Nuestro objetivo es brindar calidad, seguridad y
              excelentes precios para todos nuestros clientes.
            </p>
            <p>
              Contamos con modelos deportivos, urbanos y de alto cilindraje,
              además de accesorios y servicio técnico especializado.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <a href="#destacadas" className="btn btn-danger btn-lg">
                Ver Destacadas
              </a>
              <a
                href="#productos"
                onClick={irACatalogo}
                className="btn btn-outline-dark btn-lg"
              >
                Ir al Catálogo
              </a>
            </div>
          </div>

          <div className="col-lg-6 text-center">
            <img
              src={xt660r}
              className="img-fluid moto-principal"
              alt="Yamaha XT 660R"
              style={{ maxWidth: '60%', height: 'auto' }}
            />
          </div>
        </div>
      </section>

      {/* MOTOS DESTACADAS */}
      <section id="destacadas" className="container py-5">
        <div className="text-center mb-5">
          <h2 className="titulo">Motos Destacadas</h2>
          <p>Descubre algunos de nuestros modelos más vendidos.</p>
        </div>

        <div className="row g-4">
          {/* Tarjeta 1 */}
          <div className="col-md-6 col-lg-3">
            <div className="card tarjeta h-100">
              <img src={mt09} className="card-img-top" alt="Yamaha MT-09" />
              <div className="card-body text-center">
                <h4 className="card-title">Yamaha MT-09</h4>
                <p className="card-text">
                  Potencia, tecnología y un diseño agresivo para quienes buscan
                  emociones en cada recorrido.
                </p>
                <h5 className="precio">$58.900.000</h5>
                <a
                  href="#productos"
                  onClick={irACatalogo}
                  className="btn btn-danger"
                >
                  Ver más
                </a>
              </div>
            </div>
          </div>

          {/* Tarjeta 2 */}
          <div className="col-md-6 col-lg-3">
            <div className="card tarjeta h-100">
              <img
                src={nmax155}
                className="card-img-top"
                alt="Yamaha NMAX 155"
              />
              <div className="card-body text-center">
                <h4 className="card-title">Yamaha NMAX 155</h4>
                <p className="card-text">
                  Scooter cómoda, económica y perfecta para la ciudad.
                </p>
                <h5 className="precio">$16.900.000</h5>
                <a
                  href="#productos"
                  onClick={irACatalogo}
                  className="btn btn-danger"
                >
                  Ver más
                </a>
              </div>
            </div>
          </div>

          {/* Tarjeta 3 */}
          <div className="col-md-6 col-lg-3">
            <div className="card tarjeta h-100">
              <img src={xre300} className="card-img-top" alt="Honda XRE 300" />
              <div className="card-body text-center">
                <h4 className="card-title">Honda XRE 300</h4>
                <p className="card-text">
                  Ideal para carretera y caminos destapados con máxima
                  comodidad.
                </p>
                <h5 className="precio">$24.500.000</h5>
                <a
                  href="#productos"
                  onClick={irACatalogo}
                  className="btn btn-danger"
                >
                  Ver más
                </a>
              </div>
            </div>
          </div>

          {/* Tarjeta 4 */}
          <div className="col-md-6 col-lg-3">
            <div className="card tarjeta h-100">
              <img src={r15} className="card-img-top" alt="Yamaha R15" />
              <div className="card-body text-center">
                <h4 className="card-title">Yamaha R15</h4>
                <p className="card-text">
                  Deportiva liviana con excelente rendimiento y diseño moderno.
                </p>
                <h5 className="precio">$18.500.000</h5>
                <a
                  href="#productos"
                  onClick={irACatalogo}
                  className="btn btn-danger"
                >
                  Ver más
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROMOCIONES */}
      <section className="promocion py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <h2>¡Promoción del mes!</h2>
              <p>Compra tu motocicleta este mes y recibe:</p>
              <ul>
                <li>✔ Casco certificado.</li>
                <li>✔ SOAT con descuento.</li>
                <li>✔ Primera revisión totalmente gratis.</li>
                <li>✔ Financiación hasta 72 meses.</li>
              </ul>
              <a
                href="#contacto"
                onClick={irAContacto}
                className="btn btn-light btn-lg"
              >
                Solicitar información
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFICIOS */}
      <section className="container py-5">
        <div className="text-center mb-5">
          <h2 className="titulo">¿Por qué elegirnos?</h2>
        </div>

        <div className="row text-center g-4">
          <div className="col-md-3">
            <div className="beneficio">
              <i className="bi bi-award-fill icono"></i>
              <h4>Calidad</h4>
              <p>Motos originales con garantía.</p>
            </div>
          </div>

          <div className="col-md-3">
            <div className="beneficio">
              <i className="bi bi-shield-check icono"></i>
              <h4>Garantía</h4>
              <p>Respaldo en nuestros modelos.</p>
            </div>
          </div>

          <div className="col-md-3">
            <div className="beneficio">
              <i className="bi bi-truck icono"></i>
              <h4>Entrega</h4>
              <p>Envíos a todo Colombia.</p>
            </div>
          </div>

          <div className="col-md-3">
            <div className="beneficio">
              <i className="bi bi-headset icono"></i>
              <h4>Soporte</h4>
              <p>Atención personalizada.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}