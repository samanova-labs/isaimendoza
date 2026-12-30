import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Arrow, Grain, kernel } from './Icons'
import { episodes, contact, youtube } from './content'
import type { Player } from './Player'
import Hero, { photoSet, Seeds } from './Hero'
import { Decision } from './Decision'
import { Articles, Academy } from './Editorial'
import { Introduction, type IntroProps } from './Intro'
import './home.css'
import './portrait.css'

function Shelf({ player: p, ...intro }: IntroProps & { player: Player }) {
  const list = useRef<HTMLUListElement>(null)
  const [current, set] = useState(0)
  function go(dir: number) {
    const el = list.current
    if (!el) return
    const count = el.children.length
    const idx = (current + dir + count) % count
    const item = el.children[idx] as HTMLElement
    el.scrollTo({
      left: item.offsetLeft - (el.firstElementChild as HTMLElement).offsetLeft,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
    set(idx)
  }
  const covers = episodes.slice(0, 3)
  return (
    <section id="episodios" tabIndex={-1} className="shelf paper" aria-labelledby="episodes">
      <div className="shelf-title">
        <h2 id="episodes">Episodios</h2>
        <p>Las decisiones del agro mexicano, de la parcela a la mesa de inversión.</p>
        <a href="/episodios/" className="see-all" aria-label="Ver todos los episodios">
          Ver todos <Arrow />
        </a>
      </div>
      <div className="broadcasts" data-covers={covers.length} data-viewing={intro.mode === 'watch' || undefined}>
        {youtube.introId && <Introduction {...intro} />}
        <div className="shelf-arrows" hidden={covers.length < 2}>
          <h3>
            {covers.every((ep) => ep.status === 'upcoming') ? 'Próximos estrenos' : 'Últimos episodios'}
          </h3>
          <button onClick={() => go(-1)} aria-label="Portada anterior">
            <Arrow angle={180} />
          </button>
          <button onClick={() => go(1)} aria-label="Portada siguiente">
            <Arrow />
          </button>
        </div>
        <ul
          className="jackets"
          ref={list}
          onScroll={(e) => {
            const el = e.currentTarget
            if (el.scrollWidth > el.clientWidth)
              set(
                Math.round((el.scrollLeft / (el.scrollWidth - el.clientWidth)) * (el.children.length - 1)),
              )
          }}
        >
          {covers.map((ep) => {
            const active = p.playing && ep === p.episode
            const upcoming = ep.status === 'upcoming'
            return (
              <li key={ep.slug} data-playable={!!p.url(ep)}>
                <a className="jacket" href={'/episodios/' + ep.slug + '/'}>
                  <img width={600} height={600} src={ep.cover} alt={upcoming ? ep.title : ''} />
                  <span>
                    <span className="jacket-meta">
                      <small className="eyebrow">{upcoming ? 'Próximamente' : ep.topic}</small>
                      {upcoming ? ep.date : ep.title}
                    </span>
                    <Arrow angle={-45} size={25} />
                  </span>
                </a>
                {p.url(ep) && (
                  <button
                    className="jacket-play"
                    aria-label={(active ? 'Pausar ' : 'Reproducir ') + ep.title}
                    onClick={() => p.toggle(ep)}
                  >
                    <Grain paused={!active} />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      {youtube.channel && (
        <a href={youtube.channel} className="see-all" target="_blank" rel="noopener noreferrer">
          Canal de YouTube <Arrow angle={-45} />
        </a>
      )}
    </section>
  )
}

function Voices({ center = false }: { center?: boolean }) {
  return (
    <div className="voices" aria-hidden="true">
      <img
        width="500"
        height="526"
        alt=""
        loading="lazy"
        className="left-voice"
        src="/marca/chile.svg"
      />
      {center && (
        <svg viewBox="0 0 100 92" className="talk-grain">
          <path d={kernel} fill="currentColor" />
        </svg>
      )}
      <img
        width="500"
        height="526"
        alt=""
        loading="lazy"
        className="right-voice"
        src="/marca/maiz.svg"
      />
    </div>
  )
}

function Aperture() {
  return (
    <svg className="aperture" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <clipPath id="grano" clipPathUnits="objectBoundingBox">
          <path data-iris="" d={kernel} />
        </clipPath>
      </defs>
      {['chile', 'plum', 'corn', 'plum', 'cream'].map((color, i) => (
        <path key={i} data-contour="" fill={'var(--' + color + ')'} d={kernel} />
      ))}
    </svg>
  )
}

function Host() {
  const scope = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = scope.current!
    let dispose: (() => void) | undefined
    let done = false
    void import('./scroll').then(({ hostAnimation }) => {
      if (!done) dispose = hostAnimation(el)
    })
    return () => {
      done = true
      dispose?.()
    }
  }, [])
  return (
    <section ref={scope} className="host" id="voces" aria-labelledby="host-name" tabIndex={-1}>
      <div id="isai" className="host-anchor" role="group" aria-labelledby="host-name" tabIndex={-1} />
      <div className="host-stage">
        <svg className="voice-lines" aria-hidden="true" viewBox="0 0 400 174" fill="none">
          {[0, 1, 2, 3, 4].map((n) => (
            <path
              key={n}
              d="M-60 148 C74 152 132 5 291 35S421 118 485 40"
              stroke={n < 3 ? 'var(--chile)' : 'var(--corn)'}
              strokeWidth={14}
              transform={'translate(-14 ' + 27 * n + ')'}
            />
          ))}
        </svg>
        <Aperture />
        <a className="host-cue" href="#isai" aria-label="Con Isaí · Ir al retrato">
          <span className="editorial">Con Isaí</span>
          <Arrow angle={90} size={32} />
        </a>
        <div className="host-inner">
          <div className="host-photo">
            <img
              width="1200"
              height="1800"
              src="/fotos/58-1200.webp"
              srcSet={photoSet(58)}
              sizes="(max-width: 700px) 290vw, 154vw"
              loading="lazy"
              alt="Isaí junto al micrófono en el estudio"
            />
          </div>
          <div className="host-text">
            <p className="eyebrow">Al micrófono</p>
            <h2 id="host-name" className="editorial">
              Isaí
              <svg viewBox="0 0 452 52" aria-hidden="true">
                <path d="M1 40Q246 -2 448 26Q234 20 0 52Z" />
              </svg>
            </h2>
            <p className="question">
              ¿Qué ves cuando recorres una parcela? <br />
              ¿Qué cuentas haces antes de invertir?
            </p>
            <p className="intro">
              Isaí Mendoza Martínez conversa con quienes toman esas decisiones en el agro mexicano.
            </p>
            <div className="bio-actions">
              <a
                className="trajectory"
                href={contact.portfolio}
                target="_blank"
                rel="noopener noreferrer"
              >
                Conocer mi trayectoria <Arrow angle={-45} />
              </a>
              <a className="trajectory" href="/#aprende">
                Ver cursos <Arrow angle={90} size={19} />
              </a>
            </div>
          </div>
          <Seeds />
        </div>
        <Voices />
      </div>
    </section>
  )
}
export function Home({ player, reveal, ask }: {
  player: Player
  reveal: (target: HTMLElement) => void
  ask: () => void
}) {
  const [mode, show] = useState<IntroProps['mode']>('idle')
  const preview = useCallback(() => {
    show(current => current === 'idle' ? 'preview' : current)
  }, [])
  useEffect(() => {
    if (player.playing) show('closed')
  }, [player.playing])
  useLayoutEffect(() => {
    if (location.hash !== '#presentacion' && location.hash !== '#episodios') {
      show(current => current === 'watch' ? 'closed' : current)
    }
  }, [location.hash])
  function present() {
    const target = document.getElementById('presentacion')
    if (!target) return
    if (player.playing) player.toggle(player.episode)
    target.focus({ preventScroll: true })
    show('watch')
    reveal(target)
  }
  function stop() {
    show('closed')
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('#presentacion button')?.focus({ preventScroll: true })
    })
  }
  return (
    <>
      <Hero player={player} present={present} />
      <Shelf player={player} present={present} mode={mode} preview={preview} stop={stop} />
      <Host />
      <Decision />
      <Articles />
      <Academy ask={ask} />
    </>
  )
}
export function Footer({ contact: write }: { contact: () => void }) {
  return (
    <footer>
      <section className="contact" id="contacto" aria-label="Contacto" tabIndex={-1}>
        <Voices center />
        <div className="contact-text">
          <p className="eyebrow">Contacto</p>
          <h2>
            ¿Qué le quieres <em>preguntar a Isaí?</em>
          </h2>
          <p className="contact-intro">Preguntas para el podcast, asesorías y consultoría.</p>
          <button onClick={write} aria-haspopup="dialog">
            Escríbenos <Arrow angle={-45} size={26} />
          </button>
        </div>
      </section>
      <div className="signoff">
        <a href="/" className="footer-mark">
          <img src="/marca/claro.svg" width="3000" height="368" alt="A campo abierto · Inicio" />
        </a>
        <div className="footer-links">
          <nav aria-label="Redes personales de Isaí">
            {contact.profiles.map(([label, url]) => (
              <a href={url} key={url} rel="noopener noreferrer" target="_blank">
                {label}
                <Arrow size={17} angle={-45} />
              </a>
            ))}
          </nav>
          <a href="#inicio">
            Volver arriba <Arrow angle={-90} size={20} />
          </a>
        </div>
      </div>
    </footer>
  )
}
