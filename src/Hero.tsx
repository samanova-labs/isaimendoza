import { memo } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { type Player, Controls, Progress } from './Player'
import { Grain, Waves, Arrow, kernel } from './Icons'
import { episodes, youtube } from './content'
import './hero.css'

const cut =
  'M507 1131L551 895L592 791L641 689L678 639L791 568L816 512L795 440L791 325L847 300L881 254L967 256L1026 295L1054 381L1039 506L1064 562L1179 625L1226 678L1304 953L1292 1200Z'
export function photoSet(photo: 65 | 58) {
  return (photo === 65 ? [720, 1080, 1440, 1920, 2560] : [600, 900, 1200, 1800, 2400])
    .map((width) => '/fotos/' + photo + '-' + width + '.webp ' + width + 'w')
    .join(', ')
}
export function Seeds() {
  return (
    <svg className="kernels" viewBox="-30 -72 146 170" aria-hidden="true" fill="currentColor">
      {[
        [0, -38, 42, 13],
        [56, 4, 55, 46],
        [79, 70, 38, 75],
      ].map(([x, y, width, a]) => (
        <g
          key={x}
          transform={
            'translate(' +
            x +
            ' ' +
            y +
            ') rotate(' +
            a +
            ') scale(' +
            width * 0.0086 +
            ' ' +
            width * 0.0136 +
            ') translate(-50 -45)'
          }
        >
          <path d={kernel} />
        </g>
      ))}
    </svg>
  )
}
const Portrait = memo(function Portrait() {
  return (
    <div className="portrait" aria-hidden="true">
      <svg className="furrows" viewBox="0 0 1440 810" fill="none">
        {[0, 75, 150, 225, 300].map((dx) => (
          <path
            key={dx}
            stroke="currentColor"
            strokeWidth="36"
            d={
              'M' +
              (1089 + dx) +
              ' 838 C' +
              (1252 + dx) +
              ' 714 ' +
              (1095 + dx) +
              ' ' +
              (484 + dx * 0.38) +
              ' ' +
              (1470 + dx) +
              ' ' +
              (334 + dx * 0.43)
            }
          />
        ))}
      </svg>
      <Seeds />
      <div className="camera">
        <svg aria-hidden="true" className="keyline" viewBox="0 0 1800 1200">
          <defs>
            <clipPath id="isai-cut" clipPathUnits="objectBoundingBox">
              <path transform="scale(.00055555556 .00083333333)" d={cut} />
              <path className="iris" transform="translate(.514 .48) scale(.0001)" d={kernel} />
            </clipPath>
          </defs>
          <path className="paper-cut" d={cut} fill="none" stroke="currentColor" strokeWidth={29} />
        </svg>
        <div className="negative">
          <img
            src="/fotos/65-1440.webp"
            alt=""
            width="1800"
            height="1200"
            fetchPriority="high"
            srcSet={photoSet(65)}
            sizes="(max-width: 700px) 194vw, 137vw"
          />
        </div>
      </div>
    </div>
  )
})
export default function Hero({ player: p, present }: { player: Player; present: () => void }) {
  const open = p.playing
  const ep = p.started ? p.episode : (episodes.find((e) => p.url(e)) ?? episodes[0])
  const upcoming = episodes.find((e) => e.status === 'upcoming')
  const reduced = useReducedMotion()
  const action = open ? 'Pausar' : p.started ? 'Continuar episodio' : 'Reproducir el último episodio'
  return (
    <section className={'hero' + (open ? ' in-studio' : '')} aria-label="A campo abierto con Isaí">
      <div className="scene">
        <Portrait />
        <span className="sr-only" role="img" aria-label="Isaí frente al micrófono de A campo abierto" />
        <div className="kicker eyebrow flex items-center">
          <Waves />
          {open ? 'Ahora suena' : 'Podcast del agro mexicano'}
        </div>
        <h1 className="poster-title">
          El campo
          <br />
          toma la
          <br />
          <em>
            palabra.
            <svg viewBox="0 0 500 41" aria-hidden="true">
              <path d="M1 24Q223 -8 485 15Q207 12 4 40Z" />
            </svg>
          </em>
        </h1>
        <a className="byline" href="/#isai" aria-label="Con Isaí · Sobre el conductor">
          <img src="/marca/con-isai.svg" alt="con Isaí" width="275" height="202" />
        </a>
        {open && (
          <motion.h2
            className="studio-title"
            key={ep.slug}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.34 }}
            data-long={!ep.studioLines}
          >
            {ep.studioLines ? (
              <>
                <span className="title-wide">
                  {ep.studioLines[0]}
                  <br />
                  {ep.studioLines[1]} <em>{ep.studioLines[2]}</em>
                </span>
                <span className="title-compact">
                  {ep.lines[0]} <em>{ep.lines[1]}</em>
                </span>
              </>
            ) : (
              <>
                {ep.lines[0]} <em>{ep.lines[1]}</em>
              </>
            )}
          </motion.h2>
        )}
      </div>
      <div className="deck" data-deck="">
        {!p.url(ep) && !youtube.introId ? (
          <a href="/#episodios" className="hero-play">
            <span className="hero-kernel">
              <svg aria-hidden="true" viewBox="0 0 100 100" className="grain">
                <path d={kernel} fill="var(--grain-fill,var(--corn))" transform="translate(0 5)" />
                <path
                  d="M50 27V67 M32 49L50 67L68 49"
                  fill="none"
                  stroke="var(--grain-ink,var(--plum))"
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="now">
              <span className="eyebrow">{upcoming ? 'Estreno · ' + upcoming.date : 'El podcast'}</span>
              <strong>{upcoming ? 'Ver próximos episodios' : 'Ver episodios'}</strong>
            </span>
          </a>
        ) : (
          <button
            onClick={() => (p.url(ep) ? p.toggle(ep) : present())}
            className="hero-play"
            type="button"
            aria-controls={p.url(ep) ? undefined : 'presentacion'}
            aria-label={open ? action + ' ' + ep.title : undefined}
          >
            <span className="hero-kernel">
              <Grain paused={!open} />
            </span>
            {!open && (
              <span className="now">
                <span className="eyebrow">{p.url(ep) ? action : 'Conoce el podcast · ' + youtube.introDuration}</span>
                <strong>{p.url(ep) ? ep.title : 'Ver presentación'}</strong>
              </span>
            )}
          </button>
        )}
        {open && (
          <motion.div
            className="deck-controls"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.26 }}
          >
            <Progress player={p} episode={ep} />
            <Controls player={p} episode={ep} />
            <a href={'/episodios/' + ep.slug} className="to-episode" aria-label="Ver episodio">
              <span>Ver episodio</span>
              <Arrow />
            </a>
          </motion.div>
        )}
      </div>
    </section>
  )
}
