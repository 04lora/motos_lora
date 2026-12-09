import cb190r from '../assets/images/cb190r.png';
import dominar400 from '../assets/images/dominar400.png';
import dt125 from '../assets/images/dt125.png';
import dt175 from '../assets/images/dt175.png';
import mt03 from '../assets/images/mt03.png';
import mt09 from '../assets/images/mt09.png';
import nmax155 from '../assets/images/Nmax155.png';
import r15 from '../assets/images/r15.png';
import xre300 from '../assets/images/xre300.png';
import xt660r from '../assets/images/xt660r.png';

const slides = [
  {
    img: cb190r,
    titulo: 'HONDA CB190R',
    texto: 'Diseño urbano, agilidad y estilo en cada kilómetro.',
    btnTexto: 'Ver Destacadas',
    btnHref: '#destacadas',
    btnClase: 'btn-danger',
  },
  {
    img: dominar400,
    titulo: 'BAJAJ DOMINAR 400',
    texto: 'Potencia y presencia para carretera y ciudad.',
    btnTexto: 'Ver Destacadas',
    btnHref: '#destacadas',
    btnClase: 'btn-danger',
  },
  {
    img: dt125,
    titulo: 'YAMAHA DT 125',
    texto: 'Un clásico de dos tiempos que nunca pasa de moda.',
    btnTexto: 'Conócenos',
    btnHref: '#nosotros',
    btnClase: 'btn-light',
  },
  {
    img: dt175,
    titulo: 'YAMAHA DT 175',
    texto: 'Fuerza y versatilidad en cualquier terreno.',
    btnTexto: 'Conócenos',
    btnHref: '#nosotros',
    btnClase: 'btn-light',
  },
  {
    img: mt03,
    titulo: 'YAMAHA MT-03',
    texto: 'Actitud naked y respuesta ágil para el día a día.',
    btnTexto: 'Contáctanos',
    btnHref: '#contacto',
    btnClase: 'btn-danger',
  },
  {
    img: mt09,
    titulo: 'YAMAHA MT-09',
    texto: 'Carácter deportivo y tecnología de alto nivel.',
    btnTexto: 'Contáctanos',
    btnHref: '#contacto',
    btnClase: 'btn-danger',
  },
  {
    img: nmax155,
    titulo: 'YAMAHA NMAX 155',
    texto: 'Comodidad, economía y practicidad urbana.',
    btnTexto: 'Ver Destacadas',
    btnHref: '#destacadas',
    btnClase: 'btn-light',
  },
  {
    img: r15,
    titulo: 'YAMAHA R15',
    texto: 'Estética deportiva y desempeño preciso.',
    btnTexto: 'Contáctanos',
    btnHref: '#contacto',
    btnClase: 'btn-danger',
  },
  {
    img: xre300,
    titulo: 'HONDA XRE 300',
    texto: 'Lista para asfalto, trocha y largas rutas.',
    btnTexto: 'Conócenos',
    btnHref: '#nosotros',
    btnClase: 'btn-light',
  },
  {
    img: xt660r,
    titulo: 'YAMAHA XT 660R',
    texto: 'Imponente en carretera y con espíritu aventurero.',
    btnTexto: 'Contáctanos',
    btnHref: '#contacto',
    btnClase: 'btn-danger',
  },
];

export default function Carousel() {
  return (
    <div id="carouselExample" className="carousel slide carousel-fade" data-bs-ride="carousel">
      <div className="carousel-inner">
        {slides.map((slide, index) => (
          <div
            key={slide.titulo}
            className={`carousel-item ${index === 0 ? 'active' : ''}`}
          >
            <img src={slide.img} className="d-block w-100 banner" alt={slide.titulo} />
            <div className="carousel-caption">
              <h1>{slide.titulo}</h1>
              <p>{slide.texto}</p>
              <a href={slide.btnHref} className={`btn ${slide.btnClase} btn-lg`}>
                {slide.btnTexto}
              </a>
            </div>
          </div>
        ))}
      </div>

      <button
        className="carousel-control-prev"
        type="button"
        data-bs-target="#carouselExample"
        data-bs-slide="prev"
      >
        <span className="carousel-control-prev-icon"></span>
      </button>

      <button
        className="carousel-control-next"
        type="button"
        data-bs-target="#carouselExample"
        data-bs-slide="next"
      >
        <span className="carousel-control-next-icon"></span>
      </button>
    </div>
  );
}