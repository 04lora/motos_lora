import xt660r from '../assets/images/xt660r.png';
import xre300 from '../assets/images/xre300.png';

export default function QuienesSomos({ setVista }) {
  return (
    <main className="container py-5">
      <div className="nosotros">
        <div className="row align-items-center g-4">
          <div className="col-lg-6">
            <h2 className="titulo">Quiénes Somos</h2>
            <hr />
            <p>
              En <strong>Motos Lora</strong> somos apasionados por el mundo de las motocicletas
              y trabajamos para ofrecer modelos confiables, buen respaldo y precios claros
              para cada conductor.
            </p>
            <p>
              Acompañamos tanto a quienes buscan su primera moto urbana como a quienes
              prefieren potencia, ruta o aventura en carretera.
            </p>

            <div className="row text-center mt-4 g-3">
              <div className="col-6">
                <div className="beneficio py-3 px-2">
                  <h4 className="text-rojo fw-bold mb-1">+10 Años</h4>
                  <p className="mb-0">Experiencia y confianza</p>
                </div>
              </div>
              <div className="col-6">
                <div className="beneficio py-3 px-2">
                  <h4 className="text-rojo fw-bold mb-1">100%</h4>
                  <p className="mb-0">Respaldo y calidad</p>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                className="btn btn-danger btn-lg"
                onClick={() => {
                  setVista('contacto');
                  window.scrollTo(0, 0);
                }}
              >
                Ir a Contacto
              </button>
            </div>
          </div>

          <div className="col-lg-6 text-center">
            <img
              src={xt660r}
              alt="Yamaha XT 660R"
              className="img-fluid mb-3"
              style={{ maxWidth: '75%', height: 'auto' }}
            />
            <img
              src={xre300}
              alt="Honda XRE 300"
              className="img-fluid"
              style={{ maxWidth: '65%', height: 'auto' }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}