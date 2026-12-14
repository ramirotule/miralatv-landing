export const WHATSAPP = "5492954227622";

export function waLink(text) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export const ticker = [
  "Películas",
  "Series",
  "TV argentina",
  "Fútbol argentino",
  "Noticias",
  "Novelas",
  "Estrenos",
  "Partidos",
];

export const tiles = [
  {
    id: "movies",
    kicker: "01 · Películas",
    title: "Cine para ver cuando quieras",
    text: "Estrenos, clásicos y cine argentino. Apretás play y la seguís después en otro dispositivo.",
    items: [
      "Cartelera para mirar a tu hora",
      "Clásicos y títulos argentinos",
      "Retomás la peli donde la dejaste",
    ],
    image: "/images/pelicula.jpg",
    alt: "Escena de cine, de noche bajo la lluvia",
    width: 768,
    height: 1024,
  },
  {
    id: "series",
    kicker: "02 · Series",
    title: "Temporadas enteras, a tu ritmo",
    text: "Capítulos uno atrás del otro, sin depender de la grilla. Ideal para una noche larga o un capítulo antes de dormir.",
    items: [
      "Temporadas completas",
      "Seguí la serie en la tele o en el celu",
      "Nuevos capítulos en el mismo lugar",
    ],
    image: "/images/serie.jpg",
    alt: "Escena de una serie, cuatro personas en un departamento de noche",
    width: 1024,
    height: 576,
  },
  {
    id: "tv",
    kicker: "03 · TV argentina",
    title: "La tele de siempre, sin el cable",
    text: "Canales argentinos en vivo: noticias, novelas y entretenimiento. La programación del día, en la app.",
    items: ["Televisión en vivo", "Noticias, novelas y shows", "Sin decodificador ni técnico"],
    image: "/images/canales.jpg",
    alt: "América TV, TV Pública, Net TV, elnueve, Telefe, Canal Trece y muchos más",
    width: 1024,
    height: 576,
  },
  {
    id: "futbol",
    kicker: "04 · Fútbol argentino",
    title: "La Liga, incluida",
    text: "El fútbol argentino entra con la tele. El partido en el living o en el celular si estás afuera.",
    items: [
      "Partidos del fútbol argentino en vivo",
      "Miralos en la Smart TV o en el celu",
      "Si llegaste tarde, volvé al gol",
    ],
    image: "/images/futbol.png",
    alt: "Jugadores del fútbol argentino, con los logos de la LPF y AFA Play",
    width: 800,
    height: 640,
  },
];

export const plans = [
  {
    id: "tv",
    kicker: "Canales en vivo",
    name: "TV argentina",
    price: "$9.999",
    for: "Incluye el fútbol argentino.",
    lpf: true,
    items: [
      "Canales argentinos en vivo",
      "Noticias, novelas y entretenimiento",
      "Partidos del fútbol argentino",
      "En la Smart TV, el celu o la compu",
    ],
    message: "Quiero la suscripción de canales en vivo",
  },
  {
    id: "cine",
    kicker: "Para ver cuando quieras",
    name: "Películas y series",
    price: "$9.999",
    for: "El catálogo, a tu ritmo.",
    note: "No incluye el fútbol argentino.",
    items: [
      "Películas para mirar a tu hora",
      "Series por temporada",
      "Cine argentino y estrenos",
      "Seguís en otro dispositivo",
    ],
    message: "Quiero la suscripción de películas y series",
  },
  {
    id: "combo",
    kicker: "Cine y canales",
    name: "Cine + canales",
    price: "$16.999",
    for: "Las dos suscripciones, juntas.",
    featured: true,
    badge: "Combo",
    items: [
      "Películas y series",
      "Canales argentinos en vivo",
      "Fútbol argentino incluido",
      "En la Smart TV, el celu o la compu",
    ],
    message: "Quiero la suscripción de combo cine + canales",
  },
];

export const devices = [
  ["▣", "Smart TV"],
  ["▢", "Celular"],
  ["▭", "Tablet"],
  ["⌨", "Compu"],
  ["▣", "TV Box"],
  ["◎", "Chromecast"],
];

export const faqs = [
  {
    id: "que-es",
    q: "¿Qué es miralaTV?",
    kind: "text",
    text: "Es una app por suscripción para ver películas, series y la televisión argentina, con el fútbol argentino. Necesitás internet y un dispositivo compatible. No hace falta cable ni decodificador.",
  },
  {
    id: "incluye",
    q: "¿Qué incluye el servicio?",
    kind: "checks",
    items: [
      { strong: "TV argentina", rest: " sale $9.999 e incluye los canales en vivo y el fútbol argentino." },
      { strong: "Películas y series", rest: " salen lo mismo, $9.999. No incluyen el fútbol argentino." },
      { strong: "Combo cine + canales", rest: " sale $16.999 y junta las dos." },
    ],
  },
  {
    id: "futbol",
    q: "¿El fútbol argentino está incluido?",
    kind: "checks",
    items: [
      { strong: "TV argentina", rest: ", $9.999: el fútbol argentino está incluido." },
      { strong: "Combo cine + canales", rest: ", $16.999: también está incluido." },
      { strong: "Películas y series", rest: ", $9.999: el fútbol no está incluido.", out: true },
    ],
  },
  {
    id: "dispositivos",
    q: "¿En qué dispositivos funciona?",
    kind: "text",
    text: "En Smart TV, celular, tablet y computadora. Si el televisor no tiene la app, se puede usar con un TV Box o un Chromecast.",
  },
  {
    id: "precio",
    q: "¿Cuánto sale?",
    kind: "text",
    text: "TV argentina y películas y series salen $9.999 cada una. El combo cine + canales sale $16.999.",
  },
];
