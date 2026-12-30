# A campo abierto con Isaí

Podcast, artículos y cursos de Isaí Mendoza sobre el agro mexicano. Este proyecto usa React, TypeScript, Vite y Tailwind CSS y se sirve como sitio estático en la raíz de `https://isaimendoza.com/`.

## Compilar y probar

Con Node.js 24 y npm, ejecuta estos comandos en la carpeta que contiene `package.json`.

```sh
npm ci
npm run build
npm run preview
```

Abre [la portada local](http://127.0.0.1:4173/). Pulsa Control + C en la terminal para cerrar la vista previa. Para trabajar con recarga automática usa `npm run dev`.

La compilación comprueba los tipos de TypeScript, genera los archivos estáticos en `dist/` y crea un `index.html` para la portada, el archivo de episodios y cada episodio. Las direcciones canónicas y las imágenes para redes usan el dominio configurado en `scripts/routes.mjs`. El servidor de vista previa solo se utiliza en desarrollo.

## Publicación en GitHub Pages

El flujo de `.github/workflows/pages.yml` requiere que GitHub Pages use GitHub Actions. Se inicia manualmente desde la rama `main`. El flujo compila y publica únicamente el contenido de `dist/`. Los cambios en el repositorio por sí solos no publican el sitio. Esta configuración supone un dominio propio y rutas desde la raíz.

## Editar el sitio

### Calendario del podcast

El archivo `src/episodes.json` alimenta la portada, el buscador, el archivo y las fichas. Conserva como mínimo un registro. La portada muestra los tres primeros. Coloca primero la publicación disponible más reciente y ordena los próximos estrenos por fecha.

| Campo | Uso |
| --- | --- |
| `status` | `upcoming` muestra «Próximamente». Usa `published` cuando exista una publicación confirmada. |
| `number`, `date` | Número como texto de tres dígitos y fecha legible, por ejemplo `001` y `Enero de 2027`. |
| `slug` | Ruta única. Conserva las rutas existentes cuando cambie el estado. |
| `title`, `topic` | Título y tema. El título genérico identifica cada anuncio hasta contar con uno definitivo. |
| `lines`, `studioLines` | Título dividido en dos partes para celular y ficha. Opcionalmente, tres líneas para el estudio en escritorio. |
| `cover` | Ruta a la portada cuadrada, por ejemplo `/portadas/001.svg` para un archivo en `public/portadas`. |
| `audio` | Ruta local a una grabación autorizada en `public/audio`, por ejemplo `/audio/001.mp3`. Un episodio necesita estado publicado y archivo configurado para activar el reproductor. |
| `question`, `summary` | Pregunta de apertura y sinopsis. El resumen también se utiliza en los metadatos. |
| `guest`, `location`, `transcript`, `sources` | Información complementaria opcional. Los campos vacíos se ocultan. |

El primer audio publicado activa la escucha en portada. Durante la reproducción se descubre el estudio y el minirreproductor conserva la posición al navegar. La dinámica «¿Tú qué harías?» está guardada en `src/Decision.tsx`. Solo se activa si hay una grabación publicada que corresponde al caso de riego. Para una decisión distinta hay que adaptar primero el contenido y el identificador.

### Enlaces, archivo y formación

Todos los siguientes campos están en `src/content.ts`.

- **Presentación**. La [intro de Isaí](https://youtu.be/SVygQV27BC8) se reproduce dentro de Episodios. El enlace directo es `/#presentacion`. Para cambiarla, sustituye `youtube.introId` por el identificador de otro video que permita la inserción en YouTube y ajusta su duración en `youtube.introDuration`. En `youtube.channel` coloca la dirección completa del canal. Los dos campos se pueden activar por separado. La intro se inicia en silencio al entrar en pantalla y se pausa al salir. «Activar sonido» amplía el video y mantiene la posición. Con movimiento reducido o ahorro de datos detectado se inicia solo al pulsar la portada del video o «Ver presentación». El video se cierra desde el pie del reproductor. Al publicar audio, la presentación sigue accesible desde Episodios.
- El [newsletter de Isaí](https://www.linkedin.com/newsletters/agronegocios-y-entorno-rural-7054982885497323520/) se configura en `newsletter`. Cada entrada de `editions` tiene un tema breve, el título original, la ilustración de portada en `cover` (usa `pen`, `exchange` o `maize`), fecha, duración en minutos, pregunta de portada en tres líneas, resumen y URL de la edición. La selección muestra tres ejemplos. Para renovarla sustituye el contenido de una edición. LinkedIn gestiona la suscripción.
- El archivo de `publications` admite artículos, entrevistas, conferencias e investigaciones. Usa `shortTitle` para abreviar el título sin quitar el original. Agrega párrafos en `paragraphs` para lectura local o enlaza la fuente con `link` y `action`. Preserva la autoría y la fecha.
- En `courses` se incluyen solo fichas de INDERS que acreditan a Isaí Mendoza Martínez como docente. Cada curso lleva `title`, `goal`, `hours` y `url`. En `extra` puedes añadir un acceso gratuito. Agrega `date` cuando INDERS confirme una nueva edición con año y retírala al vencer. «Pedir fechas» prepara un correo dirigido al contacto de Isaí con el curso de interés.
- **Isaí**. En `contact` están el portafolio, el correo, los perfiles personales y los motivos de contacto. Los datos provienen del [portafolio de Isaí](https://isaimendozaportfolio.vercel.app/#contacto). Las preguntas y la presentación breve están en `src/Home.tsx`.

## Recursos

El boletín de `src/Editorial.tsx` permite cambiar de edición con botones, las flechas del teclado o al deslizar la portada en el celular. `src/Prints.tsx` contiene las ilustraciones de cada edición y el retrato de los cursos.

Las imágenes y las portadas se guardan en `public/`. Los archivos de fuentes y sus licencias se encuentran en `public/tipos/`. El formulario de contacto abre un borrador en la aplicación de correo del visitante.
