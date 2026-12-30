import { useState, useEffect, useRef, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion } from 'motion/react'
import './styles.css'
import { episodes, contact, navigation, courses } from './content'
import { Arrow, Search } from './Icons'
import { usePlayer, MiniPlayer } from './Player'
import { Home, Footer } from './Home'
import { Archive, EpisodePage } from './Episodes'

type Panel = 'menu' | 'contact' | 'training'
const episodesPath = '/episodios'
const here = () => location.pathname + location.search + location.hash
function Header({ page, panel }: { page: string; panel: (p: Panel) => void }) {
  const mast = useRef<HTMLElement>(null)
  useEffect(() => {
    if (page !== '/') return
    const el = mast.current!
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href^="/#"]'))
    const sections = links.map((a) => document.querySelector(a.hash === '#isai' ? '#voces' : a.hash))
    let prev = window.scrollY
    let active = -1
    function update() {
      const y = Math.max(0, window.scrollY)
      const away = y > innerHeight * 0.68
      el.toggleAttribute('data-floating', away)
      if (!away || y > prev + 16) {
        el.removeAttribute('data-visible')
        prev = y
      } else if (y < prev - 16) {
        el.toggleAttribute('data-visible', true)
        prev = y
      }
      const n = !away
        ? -1
        : sections.reduce(
            (last, section, i) =>
              section && section.getBoundingClientRect().top < innerHeight * 0.38 ? i : last,
            -1,
          )
      // La navegación nunca debe ocultar el inicio de la sección elegida.
      const destination = document.activeElement?.closest('section, #isai')
      if (
        destination &&
        Math.abs(destination.getBoundingClientRect().top) < 2
      )
        el.removeAttribute('data-visible')
      if (n !== active) {
        links[active]?.removeAttribute('aria-current')
        links[n]?.setAttribute('aria-current', 'location')
        active = n
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      el.removeAttribute('data-floating')
      el.removeAttribute('data-visible')
      links[active]?.removeAttribute('aria-current')
    }
  }, [page])
  return (
    <header
      ref={mast}
      className={'mast ' + (page === '/' ? 'over' : page === episodesPath ? 'paper' : '')}
    >
      <a className="logotype" href="/" aria-label="A campo abierto · Inicio">
        <img
          src={page === episodesPath ? '/marca/oscuro.svg' : '/marca/claro.svg'}
          alt="A campo abierto"
          width="3000"
          height="368"
        />
      </a>
      <nav aria-label="Principal">
        {navigation.map(([label, url]) => (
          <a
            href={url}
            key={url}
            aria-current={url === '/#episodios' && page === episodesPath ? 'location' : undefined}
          >
            {label}
          </a>
        ))}
        <a className="search" href="/episodios/?buscar" aria-label="Buscar episodios">
          <Search />
        </a>
        <button
          aria-label="Abrir menú"
          aria-haspopup="dialog"
          className="menu-toggle"
          onClick={() => panel('menu')}
        >
          <svg width="30" height="14" aria-hidden="true">
            <path d="M0 2h30M0 12h30" stroke="currentColor" strokeWidth="2.4" />
          </svg>
        </button>
      </nav>
    </header>
  )
}

function Dialog({ mode, close }: { mode: Panel; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [message, change] = useState('')
  const trainingIndex = contact.reasons.findIndex(([label]) => label === 'Cursos con Isaí')
  const [reason, choose] = useState(mode === 'training' ? trainingIndex : 0)
  const [course, selectCourse] = useState(courses[0].title)
  const training = reason === trainingIndex
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={(mode === 'training' ? 'contact' : mode) + '-panel'}
      ref={ref}
      aria-labelledby="panel-heading"
      onCancel={close}
      onClick={(evt) => {
        if (evt.target === ref.current) {
          const b = ref.current.getBoundingClientRect()
          if (
            evt.clientX < b.left ||
            evt.clientX > b.right ||
            evt.clientY < b.top ||
            evt.clientY > b.bottom
          )
            close()
        }
      }}
    >
      <div className="flex justify-between items-center">
        <img width="175" height="22" src="/marca/oscuro.svg" alt="A campo abierto" />
        <button className="close-button" onClick={close} aria-label="Cerrar">
          <svg width="24" height="24" aria-hidden="true">
            <path d="M2 2L22 22M2 22L22 2" fill="none" stroke="currentColor" strokeWidth="2.2" />
          </svg>
        </button>
      </div>
      <motion.div key={mode} initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.24 }}>
        {mode === 'menu' && (
          <>
            <h2 id="panel-heading">Menú</h2>
            {navigation.map(([label, url]) => (
              <a className="dialog-link" key={label} href={url}>
                {label}
                <Arrow />
              </a>
            ))}
          </>
        )}
        {(mode === 'contact' || mode === 'training') && (
          <>
            <h2 id="panel-heading">{training ? 'Próximas fechas' : 'Escríbenos'}</h2>
            {mode !== 'training' && (
              <>
                <label htmlFor="reason">Motivo del mensaje</label>
                <select
                  id="reason"
                  value={reason}
                  onChange={(event) => choose(Number(event.target.value))}
                >
                  {contact.reasons.map(([label], i) => (
                    <option value={i} key={label}>
                      {label}
                    </option>
                  ))}
                </select>
              </>
            )}
            {training && (
              <>
                <label htmlFor="course">Curso de interés</label>
                <select id="course" value={course} onChange={(evt) => selectCourse(evt.target.value)}>
                  {courses.map((c) => (
                    <option key={c.title}>{c.title}</option>
                  ))}
                </select>
              </>
            )}
            <label htmlFor="question">{contact.reasons[reason][1]}</label>
            <textarea
              id="question"
              placeholder={training ? 'Quisiera conocer las próximas fechas y cómo inscribirme.' : ''}
              value={message}
              onChange={(event) => change(event.target.value)}
            />
            <p>
              Se abrirá un borrador en tu aplicación de correo para <strong>{contact.email}</strong>.
            </p>
            <a
              className="action"
              href={
                'mailto:' +
                contact.email +
                '?subject=' +
                encodeURIComponent(
                  'A campo abierto · ' + (training ? 'Curso de ' + course : contact.reasons[reason][0]),
                ) +
                '&body=' +
                encodeURIComponent(
                  message.trim() ||
                    (training
                      ? 'Hola, quisiera conocer las próximas fechas de ' +
                        course +
                        ' y cómo inscribirme. Gracias.'
                      : ''),
                )
              }
            >
              Abrir en correo <Arrow angle={-45} size={20} />
            </a>
          </>
        )}
      </motion.div>
    </dialog>
  )
}

function App() {
  const [route, navigate] = useState(here)
  const [panel, open] = useState<Panel | null>(null)
  const p = usePlayer()
  const page = location.pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/'
  const episode = episodes.find((e) => page === '/episodios/' + e.slug)
  const searching = new URLSearchParams(location.search).has('buscar') && !location.hash
  const scroll = useRef<typeof import('./scroll').scrollToSection | null>(null)
  const first = useRef(true)
  useEffect(() => {
    let off: (() => void) | undefined,
      alive = true
    void import('./scroll').then((mod) => {
      if (alive) {
        scroll.current = mod.scrollToSection
        off = mod.smoothPage()
      }
    })
    return () => {
      alive = false
      off?.()
    }
  }, [])
  function position() {
    const target = document.getElementById(location.hash.slice(1))
    // Medir las secciones siguientes con el video ya recogido al salir por el menú.
    if (target && !target.closest('#episodios')) {
      document.getElementById('episodios')?.getAnimations().forEach((animation) => {
        if (animation instanceof CSSTransition && animation.transitionProperty === '--intro-progress')
          animation.finish()
      })
    }
    if (searching && !location.hash) {
      if (scroll.current) scroll.current(0, true)
      else window.scrollTo(0, 0)
      document.getElementById('buscar')?.focus({ preventScroll: true })
      return
    }
    if (target && target.id !== 'inicio') target.focus({ preventScroll: true })
    else document.getElementById('inicio')?.focus({ preventScroll: true })
    // El enlace compartido conserva el título y las portadas junto al reproductor.
    const dest = target?.id === 'presentacion' ? document.getElementById('episodios')! : target ?? 0
    if (scroll.current) scroll.current(dest, !target)
    else window.scrollTo(0, dest ? dest.getBoundingClientRect().top + scrollY : 0)
  }
  useLayoutEffect(() => {
    document.title =
      (episode?.title ?? (page === '/' ? 'Podcast del agro mexicano' : 'Episodios')) +
      ' · A campo abierto con Isaí'
    const init = first.current
    first.current = false
    if (!init || location.hash || searching) {
      const id = requestAnimationFrame(position)
      return () => cancelAnimationFrame(id)
    }
  }, [route])
  useEffect(() => {
    const onPop = () => {
      open(null)
      navigate(here())
    }
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
        return
      const el = (e.target as Element)?.closest('a')
      if (!el || el.target || el.download || el.origin !== location.origin) return
      e.preventDefault()
      open(null)
      if (el.href !== location.href) {
        history.pushState(null, '', el.href)
        navigate(here())
      } else requestAnimationFrame(position)
    }
    history.scrollRestoration = 'manual'
    addEventListener('popstate', onPop)
    document.addEventListener('click', click)
    return () => {
      removeEventListener('popstate', onPop)
      document.removeEventListener('click', click)
    }
  }, [route])
  return (
    <div id="inicio" tabIndex={-1}>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <Header page={page} panel={open} />
      <main tabIndex={-1} id="contenido">
        {page === '/' ? (
          <Home
            player={p}
            ask={() => open('training')}
            reveal={(target) => {
              document.querySelector('.mast')?.removeAttribute('data-visible')
              const box = target.getBoundingClientRect()
              const shelf = target.closest('section')!.getBoundingClientRect()
              const desktop = matchMedia('(min-width: 901px)').matches
              // En escritorio el encabezado y las dos portadas enmarcan el video.
              // En horizontal en celular centramos solamente el reproductor.
              const height = Math.min(innerHeight, innerWidth * 9 / 16 + 76)
              if (!desktop && box.top >= 76 && box.top + height <= innerHeight - 16) return
              const center = box.top - (innerHeight - height) / 2
              const top = scrollY + (desktop ? shelf.top : Math.max(shelf.top, center))
              if (scroll.current) scroll.current(top)
              else window.scrollTo(0, top)
            }}
          />
        ) : page === '/episodios' ? (
          <Archive player={p} search={searching} />
        ) : episode ? (
          <EpisodePage key={episode.slug} player={p} episode={episode} />
        ) : (
          <section className="p-12">
            <h1 className="text-4xl mb-7">Página no encontrada</h1>
            <a className="underline" href="/">
              Regresar al inicio
            </a>
          </section>
        )}
      </main>
      <Footer contact={() => open('contact')} />
      <MiniPlayer player={p} page={page} />
      {p.error && (
        <div role="alert" className="error-banner">
          {p.error}
        </div>
      )}
      {panel && <Dialog mode={panel} close={() => open(null)} />}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
