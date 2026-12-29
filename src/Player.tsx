import { useEffect, useRef, useState } from 'react'
import { episodes, type Episode } from './content'
import { Arrow, Grain, Skip, Send } from './Icons'
import './player.css'

const rates = [1, 1.25, 1.5, 1.75, 2, 0.75]
function clock(time: number) {
  return Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')
}
export function usePlayer() {
  const [episode, select] = useState(episodes[0])
  const [playing, play] = useState(false)
  const [started, start] = useState(false)
  const [position, update] = useState(0)
  const [duration, length] = useState(0)
  const [speed, rate] = useState(1)
  const [error, warn] = useState('')
  const audio = useRef<HTMLAudioElement | null>(null)
  const url = (ep: Episode) => (ep.status === 'published' ? ep.audio?.trim() || '' : '')
  const release = () => {
    if (audio.current) {
      const a = audio.current
      audio.current = null
      a.pause()
      a.removeAttribute('src')
      a.load()
    }
  }
  useEffect(() => release, [])
  function toggle(next: Episode) {
    const src = url(next)
    if (!src) return
    warn('')
    if (next === episode && playing) {
      audio.current?.pause()
      play(false)
      return
    }
    if (next !== episode) {
      release()
      update(0)
      length(0)
      select(next)
    }
    start(true)
    const a = audio.current ?? new Audio(src)
    audio.current = a
    const fail = () => {
      if (a !== audio.current) return
      warn('No se pudo abrir el audio. Revisa el archivo e inténtalo de nuevo.')
      release()
      play(false)
      start(false)
      update(0)
    }
    a.onloadedmetadata = () => {
      if (a === audio.current && Number.isFinite(a.duration)) length(a.duration)
    }
    a.ontimeupdate = () => {
      if (a === audio.current) update(a.currentTime)
    }
    a.onplay = () => {
      if (a === audio.current) play(true)
    }
    a.onpause = () => {
      if (a === audio.current) play(false)
    }
    a.onended = () => {
      if (a === audio.current) {
        play(false)
        start(false)
        update(0)
      }
    }
    a.onerror = fail
    a.playbackRate = speed
    a.play().catch((err) => {
      if (err.name !== 'AbortError') fail()
    })
  }
  function seek(seconds: number) {
    const v = Math.min(Math.max(seconds, 0), duration)
    if (audio.current && audio.current.readyState) audio.current.currentTime = v
    update(v)
  }
  function changeSpeed() {
    const v = rates[(rates.indexOf(speed) + 1) % rates.length]
    if (audio.current) audio.current.playbackRate = v
    rate(v)
  }
  return {
    episode,
    playing,
    started,
    toggle,
    speed,
    position,
    duration,
    seek,
    changeSpeed,
    error,
    url,
  }
}
export type Player = ReturnType<typeof usePlayer>
type Props = { player: Player; episode: Episode }
export function Progress({ player: p, episode }: Props) {
  const active = p.episode === episode
  const time = active ? p.position : 0
  const total = active ? p.duration : 0
  const value = total ? (time / total) * 100 : 0
  return (
    <div className="timeline">
      <div className="track">
        <i style={{ width: value + '%' }} />
      </div>
      <input
        type="range"
        min="0"
        step="0.1"
        max={total || 1}
        value={time}
        aria-label="Posición de reproducción"
        aria-valuetext={clock(time) + ' de ' + clock(total)}
        onChange={(e) => p.seek(Number(e.target.value))}
        disabled={!active || !p.started || !total}
      />
      <div className="track-time">
        <span>{clock(time)}</span>
        <span>{total ? clock(total) : '–:––'}</span>
      </div>
    </div>
  )
}
export function Controls({ player: p, episode }: Props) {
  const dis = !p.started || episode !== p.episode
  return (
    <>
      <button
        type="button"
        aria-label="Retroceder 15 segundos"
        disabled={dis}
        onClick={() => p.seek(p.position - 15)}
      >
        <Skip back />
      </button>
      <button
        type="button"
        aria-label="Avanzar 15 segundos"
        disabled={dis}
        onClick={() => p.seek(p.position + 15)}
      >
        <Skip />
      </button>
      <button
        type="button"
        className="rate"
        aria-label={'Velocidad de reproducción ' + p.speed + '×. Cambiar'}
        onClick={p.changeSpeed}
      >
        {p.speed}×
      </button>
    </>
  )
}
function Share({ episode }: { episode: Episode }) {
  const [status, set] = useState('')
  const href = location.origin + '/episodios/' + episode.slug + '/'
  useEffect(() => {
    const t = setTimeout(() => set(''), 4200)
    return () => clearTimeout(t)
  }, [status])
  async function share() {
    try {
      await navigator.clipboard.writeText(href)
      set('Enlace copiado')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') set(href)
    }
  }
  return (
    <div className="share-wrap">
      <button
        className="share flex items-center gap-2"
        aria-label="Copiar enlace del episodio"
        onClick={share}
      >
        <Send />
        <span>Copiar enlace</span>
      </button>
      {status && (
        <span className="share-notice" role="status">
          {status}
        </span>
      )}
    </div>
  )
}
export function Transport({ player: p, episode }: Props) {
  const active = p.playing && episode === p.episode
  return (
    <div className="transport" data-deck="">
      <div className="transport-row">
        <button
          type="button"
          className="transport-play"
          onClick={() => p.toggle(episode)}
          aria-label={(active ? 'Pausar ' : 'Reproducir ') + episode.title}
        >
          <Grain paused={!active} />
        </button>
        <Controls player={p} episode={episode} />
        <Share episode={episode} />
      </div>
      <Progress player={p} episode={episode} />
    </div>
  )
}
export function MiniPlayer({ player: p, page }: { player: Player; page: string }) {
  const [show, set] = useState(false)
  useEffect(() => {
    const deck = document.querySelector('[data-deck]')
    const current = page === '/' || page === '/episodios/' + p.episode.slug
    if (!deck || !current) {
      set(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => set(!entry.isIntersecting), { threshold: 0 })
    observer.observe(deck)
    return () => observer.disconnect()
  }, [page, p.episode, p.started])
  const visible = show && p.started
  useEffect(() => {
    document.body.classList.toggle('listening', visible)
  }, [visible])
  if (!visible) return null
  const ep = p.episode
  return (
    <aside className="mini" aria-label="Reproductor">
      <button
        aria-label={p.playing ? 'Pausar' : 'Reanudar'}
        className="mini-play"
        onClick={() => p.toggle(ep)}
      >
        <Grain paused={!p.playing} />
      </button>
      <a className="mini-title" href={'/episodios/' + ep.slug + '/'}>
        {ep.title}
      </a>
      <Controls player={p} episode={ep} />
      <Progress player={p} episode={ep} />
      <a className="mini-link" href={'/episodios/' + ep.slug + '/'} aria-label="Ir al episodio">
        <Arrow angle={-45} />
      </a>
    </aside>
  )
}
