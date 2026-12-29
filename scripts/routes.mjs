// Genera un index.html por ruta para que GitHub Pages sirva cada ficha al abrirla directamente.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const episodes = JSON.parse(await readFile('src/episodes.json', 'utf8'))
const index = await readFile('dist/index.html', 'utf8')
const origin = 'https://isaimendoza.com/'
if (episodes.some((e) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.slug))) {
  throw new Error('Cada ruta de episodio debe usar letras minúsculas sin acentos, números y guiones.')
}
if (
  !episodes.length ||
  episodes.some((e) => !['published', 'upcoming'].includes(e.status) || !e.number || !e.date) ||
  new Set(episodes.map((e) => e.slug)).size !== episodes.length
) {
  throw new Error('Revisa estado, número, fecha y ruta única de cada episodio.')
}
const site = 'A campo abierto con Isaí'
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const routes = [
  [
    '',
    site + ' · Podcast del agro mexicano',
    'Isaí conversa sobre las decisiones del agro mexicano, desde la visita a la parcela hasta la mesa donde se evalúa la inversión.',
  ],
  [
    'episodios/',
    'Episodios · ' + site,
    'Explora las conversaciones de Isaí sobre el agro mexicano y consulta los próximos estrenos.',
  ],
  ...episodes.map((e) => ['episodios/' + e.slug + '/', e.title + ' · ' + site, e.summary]),
]
for (const [path, name, summary] of routes) {
  const url = new URL(path, origin).href
  const preload = path
    ? ''
    : '<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="' +
      [720, 1080, 1440, 1920, 2560].map((w) => '/fotos/65-' + w + '.webp ' + w + 'w').join(', ') +
      '" imagesizes="(max-width: 700px) 194vw, 137vw" />'
  const html = index
    .replace('<meta name="theme-color"', preload + '<meta name="theme-color"')
    .replace(/<title>.*?<\/title>/, () => '<title>' + escape(name) + '</title>')
    .replace(
      /((?:name="description"|property="og:description")\s+content=")[^"]+"/g,
      (_, s) => s + escape(summary) + '"',
    )
    .replace(
      /property="og:title" content="[^"]+"/,
      () => 'property="og:title" content="' + escape(name) + '"',
    )
    .replace(
      /property="og:image" content="[^"]+"/,
      () => 'property="og:image" content="' + new URL('/compartir.jpg', origin).href + '"',
    )
    .replace(
      '</head>',
      '<link rel="canonical" href="' + url + '"/><meta property="og:url" content="' + url + '"/></head>',
    )
  await mkdir('dist/' + path, { recursive: true })
  await writeFile('dist/' + path + 'index.html', html)
}
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n')
