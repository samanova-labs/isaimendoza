import data from './episodes.json'
export type Episode = {
  number: string
  date: string
  status: 'upcoming' | 'published'
  slug: string
  title: string
  topic: string
  cover: string
  lines: string[]
  studioLines?: string[]
  question: string
  summary: string
  guest?: string
  location?: string
  transcript?: string
  sources?: string
  audio?: string
}

export const episodes: Episode[] = data.map((item) => ({
  ...item,
  status: item.status === 'published' ? 'published' : 'upcoming',
}))

export const navigation = [
  ['Episodios', '/#episodios'],
  ['Con Isaí', '/#isai'],
  ['Artículos', '/#articulos'],
  ['Aprende', '/#aprende'],
  ['Contacto', '/#contacto'],
]

export const contact = {
  portfolio: 'https://isaimendozaportfolio.vercel.app',
  email: 'isaimendoza27@gmail.com',
  profiles: [
    ['LinkedIn', 'https://www.linkedin.com/in/isai-mendoza-martinez-a31a12a4/'],
    ['Instagram', 'https://www.instagram.com/isai_mendoza27agro/'],
    ['Facebook', 'https://www.facebook.com/isai.mendoza.33'],
    ['YouTube', 'https://www.youtube.com/@ACampoAbierto.IsaiMendoza'],
  ],
  reasons: [
    ['Pregunta para el podcast', '¿Qué te gustaría que Isaí preguntara en el podcast?'],
    ['Asesoría', '¿Qué decisión necesitas tomar en tu proyecto?'],
    ['Consultoría', '¿En qué trabaja tu equipo y qué necesitan resolver?'],
    ['Cursos con Isaí', '¿Qué te gustaría saber sobre el curso?'],
  ],
}

// Los enlaces vacíos no generan controles visibles.
export const youtube = { introId: 'SVygQV27BC8', introDuration: '1:19', channel: '' }
export const newsletter = {
  name: 'Agronegocios y Entorno Rural',
  url: 'https://www.linkedin.com/newsletters/agronegocios-y-entorno-rural-7054982885497323520/',
  editions: [
    {
      topic: 'Riesgo climático',
      cover: 'pen' as const,
      title: 'Foro Nacional de Agronegocios y Cadenas de Valor 2025',
      date: '6 de febrero de 2026',
      minutes: 9,
      headline: ['¿Cómo prepararse', 'para una mala', 'temporada?'],
      summary: 'Isaí explica cómo anticipar riesgos climáticos y qué papel juega el seguro agrícola.',
      url: 'https://www.linkedin.com/pulse/foro-nacional-de-agronegocios-y-cadenas-valor-2025-mendoza-martinez-mpr8e',
    },
    {
      topic: 'Agronegocios',
      cover: 'exchange' as const,
      title: 'Agronegocios en México',
      date: '24 de mayo de 2025',
      minutes: 8,
      headline: ['¿Quiénes hacen', 'posible un', 'agronegocio?'],
      summary:
        'Del productor al vendedor, Isaí recorre la cadena que lleva una cosecha hasta el mercado.',
      url: 'https://www.linkedin.com/pulse/agronegocios-en-m%C3%A9xico-isai-mendoza-martinez-bsije',
    },
    {
      topic: 'Maíz nativo',
      cover: 'maize' as const,
      title: 'Maíz, maíz transgénico, pueblos originarios y seguridad alimentaria',
      date: '7 de agosto de 2024',
      minutes: 5,
      headline: ['¿Qué significa', 'conservar el', 'maíz nativo?'],
      summary:
        'Isaí analiza la importancia de los maíces nativos para la alimentación de los pueblos originarios.',
      url: 'https://www.linkedin.com/pulse/ma%C3%ADz-transg%C3%A9nico-pueblos-originarios-y-seguridad-mendoza-martinez-12fpe',
    },
  ],
}

export type Publication = {
  kind: 'Artículo' | 'Entrevista' | 'Investigación' | 'Conferencia' | 'Newsletter'
  source: string
  date: string
  title: string
  summary: string
  link?: string
  action?: string
  paragraphs?: string[]
  shortTitle?: string
}

export const publications: Publication[] = [
  {
    kind: 'Entrevista',
    source: 'Mundo Ejecutivo TV',
    date: '2025',
    title: 'Retos y oportunidades del sector agropecuario',
    summary:
      '¿Dónde hay espacio para emprender? Una conversación sobre la tecnología que llega a los productores y las necesidades que siguen sin resolverse.',
    action: 'Ver entrevista',
    link: 'https://www.youtube.com/watch?v=SXEtkDWDCnA',
  },
  {
    kind: 'Conferencia',
    source: 'Academia INDERS',
    date: 'Septiembre de 2025',
    title: 'El entorno de los agronegocios en México',
    summary:
      'Un recorrido por las regiones productivas de México y los mercados a los que llegan sus cosechas.',
    action: 'Ver ficha',
    link: 'https://inders.com.mx/slides/el-entorno-de-los-agronegocios-en-mexico-ml-90',
  },
  {
    kind: 'Investigación',
    source: 'Revista Mexicana de Ciencias Agrícolas',
    shortTitle: '¿Cuánto vale una visita a la presa La Boquilla?',
    date: '31 de julio de 2025',
    title: 'Estimación econométrica del excedente del consumidor de servicios recreativos ambientales',
    summary:
      'Isaí y sus coautores estiman el valor de este espacio recreativo en Chihuahua a partir del costo de viajar hasta ahí.',
    action: 'Leer estudio',
    link: 'https://cienciasagricolas.inifap.gob.mx/index.php/agricolas/es/article/view/3706',
  },
  {
    kind: 'Entrevista',
    source: 'ADN 40',
    date: '1 de noviembre de 2022',
    title: 'El campo se queda sin agua y sin jóvenes',
    summary:
      'Con Enrique de la Madrid, Isaí habla de las decisiones de riego y de cómo se organizan los productores para aprovechar el agua.',
    action: 'Ver entrevista',
    link: 'https://www.youtube.com/watch?v=fgTrXMI6rY8',
  },
  {
    kind: 'Conferencia',
    source: 'Netafim México',
    date: '29 de abril de 2021',
    title: 'Viveros Sembrando Vida',
    summary:
      'En este seminario en línea, Isaí e Ivonee Molina explican cómo funciona el programa y qué opciones de riego tienen los productores.',
    action: 'Ver conferencia',
    link: 'https://www.youtube.com/watch?v=SZT-fX-X3fc',
  },
]

type Course = {
  title: string
  goal: string
  hours: number
  date?: string
  url: string
  extra?: { title: string; url: string }
}

// Solo programas en los que la ficha de INDERS acredita a Isaí como docente.
// Las horas corresponden al programa, no al tiempo del reproductor.
// Publicar una próxima fecha únicamente cuando se confirme el año de la edición.
export const courses: Course[] = [
  {
    title: 'Agronegocios',
    goal: 'Analiza el caso del café colombiano, de la finca al mercado, para detectar oportunidades en tu propia cadena de valor.',
    hours: 9,
    url: 'https://www.inders.com.mx/slides/agronegocios-9',
  },
  {
    title: 'Emprendimiento en el agro',
    goal: 'Define a quién venderle, diseña tu modelo de negocio y compara opciones de financiamiento.',
    hours: 9,
    url: 'https://www.inders.com.mx/slides/emprendimiento-en-el-agro-8',
    extra: {
      title: 'Introducción gratuita',
      url: 'https://www.inders.com.mx/slides/emprendimiento-en-el-agro-ml-91',
    },
  },
  {
    title: 'Fondos federales',
    goal: 'Interpreta las reglas de operación y revisa si tu proyecto cumple los requisitos para solicitar apoyo.',
    hours: 7,
    url: 'https://www.inders.com.mx/slides/fondos-federales-7',
  },
]
