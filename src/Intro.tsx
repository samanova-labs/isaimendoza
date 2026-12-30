import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { youtube } from './content'
import { Arrow, Grain } from './Icons'
import { photoSet } from './Hero'

type VideoPlayer = {
  mute(): void
  unMute(): void
  isMuted(): boolean
  playVideo(): void
  pauseVideo(): void
  getPlayerState(): number
  destroy(): void
}
type YouTube = {
  Player: new (
    frame: HTMLIFrameElement,
    options: {
      host: string
      events: {
        onReady: (event: { target: VideoPlayer }) => void
        onStateChange: (event: { data: number }) => void
      }
    },
  ) => VideoPlayer
}

let loading: Promise<YouTube> | undefined
function loadPlayer() {
  const page = window as Window & { YT?: YouTube; onYouTubeIframeAPIReady?: () => void }
  if (page.YT?.Player) return Promise.resolve(page.YT)
  return loading ??= new Promise<YouTube>((resolve, reject) => {
    const script = document.createElement('script')
    page.onYouTubeIframeAPIReady = () => resolve(page.YT!)
    script.async = true
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      script.remove()
      loading = undefined
      reject(new Error('No se pudo conectar con el reproductor.'))
    }
    document.head.appendChild(script)
  })
}

export type IntroProps = {
  mode: 'idle' | 'preview' | 'watch' | 'closed'
  present: () => void
  preview: () => void
  stop: () => void
}

function IntroCover() {
  return (
    <span className="intro-still" aria-hidden="true">
      <img className="intro-portrait" src="/fotos/58-1200.webp" srcSet={photoSet(58)}
        sizes="(max-width: 900px) 125vw, 57vw" width="1200" height="1800"
        alt="" loading="lazy" />
      <svg className="intro-furrows" viewBox="0 0 640 360" aria-hidden="true">
        <path d="M0 0H128C216 0 299 70 299 180S216 360 128 360H0Z" fill="var(--plum)" />
        {[0,1,2,3,4].map(i => (
          <path key={i} d={`M-10 ${102-i*26} H130 a${83+i*26} ${78+i*26} 0 0 1 0 ${156+i*52} H-10`}
            fill="none" stroke="var(--chile)" strokeWidth="11" />
        ))}
      </svg>
      <span className="intro-grain"><Grain /></span>
    </span>
  )
}

const host = 'https://www.youtube-nocookie.com'
function Film({ previewing }: { previewing: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const api = useRef<VideoPlayer | null>(null)
  const automatic = useRef(previewing)
  // Una sola instancia. Pasar al formato grande no reinicia ni vuelve a bajar el video.
  const [source] = useState(() => {
    const params = new URLSearchParams({
      origin: location.origin, enablejsapi: '1', playsinline: '1', rel: '0',
      autoplay: previewing ? '0' : '1',
    })
    return host + '/embed/' + youtube.introId + '?' + params
  })

  useLayoutEffect(() => {
    automatic.current = previewing
    if (!previewing && api.current) {
      api.current.unMute()
      api.current.playVideo()
    }
  }, [previewing])

  useEffect(() => {
    const iframe = frame.current!
    let disposed = false
    let controller: VideoPlayer | undefined
    let visible = false
    let resume = automatic.current
    function sync() {
      const player = api.current
      if (!player) return
      if (!visible || document.hidden) {
        const state = player.getPlayerState()
        if (state === 1 || state === 3) {
          resume = automatic.current && player.isMuted()
          player.pauseVideo()
        }
      } else if (resume && automatic.current) {
        resume = false
        player.mute()
        player.playVideo()
      }
    }
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5
      sync()
    }, { threshold: 0.5 }) : undefined
    observer?.observe(iframe)
    document.addEventListener('visibilitychange', sync)
    loadPlayer().then(yt => {
      if (disposed) return
      controller = new yt.Player(iframe, {
        host,
        events: {
          onStateChange: ({ data }) => {
            // Si la carga termina fuera de pantalla, no dejar el avance en marcha.
            if (!disposed && data === 1 && automatic.current) sync()
          },
          onReady: ({ target }) => {
            if (disposed) return
            api.current = target
            if (automatic.current) sync()
            else if (target.getPlayerState() === -1 || target.getPlayerState() === 5) {
              target.unMute()
              target.playVideo()
            }
          },
        },
      })
    }).catch(() => {
      // El iframe conserva los controles nativos si se bloquea el script externo.
      if (!disposed) iframe.classList.add('ready')
    })
    return () => {
      disposed = true
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      api.current = null
      controller?.destroy()
    }
  }, [])
  return (
    <iframe
      ref={frame}
      onLoad={event => event.currentTarget.classList.add('ready')}
      src={source}
      title="Video de presentación de A campo abierto con Isaí"
      referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  )
}

export function Introduction({ mode, present, preview, stop }: IntroProps) {
  const container = useRef<HTMLDivElement>(null)
  const previewing = mode === 'preview'
  const active = previewing || mode === 'watch'
  useEffect(() => {
    const data = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (mode !== 'idle' || data?.saveData || !('IntersectionObserver' in window)) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const screen = container.current!.querySelector('.intro-screen')!
    let timer: number
    let visible = false
    function check() {
      clearTimeout(timer)
      if (!visible || document.hidden || motion.matches) return
      // Si el visitante solo pasa de largo, no se descarga el reproductor.
      timer = window.setTimeout(() => {
        if (!document.querySelector('dialog[open]') && !container.current?.querySelector('button:focus'))
          preview()
      }, 170)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.62
      check()
    }, { threshold: 0.62 })
    observer.observe(screen)
    motion.addEventListener('change', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      motion.removeEventListener('change', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [mode, preview])

  return (
    <div
      id="presentacion"
      ref={container}
      className="intro-film"
      tabIndex={-1}
      role="group"
      aria-label="Presentación de A campo abierto con Isaí"
      onKeyDown={event => {
        if (active && event.key === 'Escape') stop()
      }}
    >
      {active ? (
        <>
          <div className="intro-screen">
            <IntroCover />
            <Film previewing={previewing} />
          </div>
          <div className="intro-controls">
            {previewing ? (
              <button className="intro-listen" type="button" onClick={present}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14" />
                </svg>
                Activar sonido
              </button>
            ) : null}
            <a href={'https://youtu.be/' + youtube.introId} target="_blank" rel="noopener noreferrer">
              <span>{previewing ? 'YouTube' : 'Ver en YouTube'}</span>
              <Arrow angle={-45} size={18} />
            </a>
            <button type="button" onClick={stop} aria-label="Cerrar video">
              <span>Cerrar video</span>
              <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M2 2L16 16M2 16L16 2" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </>
      ) : (
        <button className="intro-poster" type="button" onClick={present}>
          <span className="sr-only">Ver </span>
          <span className="intro-screen"><IntroCover /></span>
          <span className="intro-caption">
            <span className="jacket-meta">
              <small className="eyebrow">Presentación · {youtube.introDuration}</small>
              A campo abierto con Isaí
            </span>
            <Arrow angle={-45} size={25} />
          </span>
        </button>
      )}
    </div>
  )
}
