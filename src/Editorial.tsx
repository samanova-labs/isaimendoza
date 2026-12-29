import { useRef, useState } from 'react'
import { Arrow, kernel } from './Icons'
import { courses, publications, newsletter, type Publication } from './content'
import { InstructorPrint, InkPrint } from './Prints'
import './editorial.css'

function SectionLabel() {
  return (
    <h2 className="print-heading" id="articles-title">
      <svg aria-hidden="true" viewBox="0 0 76 35" fill="currentColor">
        {[0, 1, 2].map((i) => (
          <path key={i} transform={'translate(' + 25 * i + ' 3) scale(.22 .31)'} d={kernel} />
        ))}
      </svg>
      Artículos
    </h2>
  )
}

function External({ url, label, context }: { url: string; label: string; context?: string }) {
  return (
    <a className="editorial-action" target="_blank" rel="noreferrer" href={url}>
      {label}
      {context && <span className="sr-only"> · {context}</span>} <Arrow angle={-45} size={21} />
    </a>
  )
}

function Reading({ item }: { item: Publication }) {
  return (
    <div className="reading-copy">
      {item.shortTitle && <p className="full-title">{item.title}</p>}
      <p>{item.summary}</p>
      {item.paragraphs?.length ? (
        <details className="full-story">
          <summary>Leer artículo completo</summary>
          {item.paragraphs.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </details>
      ) : null}
    </div>
  )
}

function PublicationRow({ item }: { item: Publication }) {
  return (
    <div className="pub-row">
      <details className="publication">
        <summary>
          <span className="pub-type">{item.kind}</span>
          <span className="publication-title">{item.shortTitle || item.title}</span>
          <span className={item.source.length > 26 ? 'pub-medium long' : 'pub-medium'}>
            <span>{item.source}</span> · {item.date.slice(-4)}
          </span>
          <span className="pub-arrow" aria-hidden="true" />
        </summary>
        <div className="publication-info">
          <p>{item.date}</p>
          <Reading item={item} />
        </div>
      </details>
      {item.link && (
        <External label={item.action || 'Leer publicación'} context={item.title} url={item.link} />
      )}
    </div>
  )
}

function Newsletter() {
  const [index, setIndex] = useState(0)
  const { editions, name, url } = newsletter
  const current = editions[index]
  const start = useRef<{ x: number; y: number } | null>(null)

  return (
    <div id="newsletter" tabIndex={-1}>
      <div className="editorial-top">
        <SectionLabel />
        <div className="edition-picker" role="group" aria-label="Elige un tema del newsletter">
          {editions.map(({ topic }, i) => (
            <button
              key={topic}
              aria-pressed={i === index}
              aria-controls="edition"
              onClick={() => setIndex(i)}
              onKeyDown={(e) => {
                const keys: Record<string, number> = {
                  ArrowLeft: (i + editions.length - 1) % editions.length,
                  ArrowRight: (i + 1) % editions.length,
                  Home: 0,
                  End: editions.length - 1,
                }
                const next = keys[e.key]
                if (next === undefined) return
                e.preventDefault()
                setIndex(next)
                e.currentTarget.parentElement
                  ?.querySelectorAll('button')
                  [next]?.focus({ preventScroll: true })
              }}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>
      <article
        className="feature"
        id="edition"
        aria-labelledby="article-heading"
        onTouchStart={(e) => {
          const t = e.touches[0]
          start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchEnd={(e) => {
          const point = start.current
          start.current = null
          if (!point) return
          const dx = e.changedTouches[0].clientX - point.x
          if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - point.y) * 2) {
            setIndex((n) => (n + (dx < 0 ? 1 : -1) + editions.length) % editions.length)
          }
        }}
      >
        <div className="print-legend">
          {current.date} · {current.minutes} min de lectura
        </div>
        <h3 id="article-heading" className="headline" aria-live="polite" aria-atomic="true">
          <span key={current.topic}>
            {current.headline[0]} <br />
            {current.headline[1]} <br />
            <em>
              {current.headline[2]}
              <svg aria-hidden="true" viewBox="0 0 490 33">
                <path d="M1 20Q184 -13 487 14C314 13 125 19 4 33Z" />
              </svg>
            </em>
          </span>
        </h3>
        <InkPrint edition={current.cover} />
        <div className="feature-copy reading-copy">
          <p key={current.topic}>{current.summary}</p>
          <External label="Leer en LinkedIn" context={current.title} url={current.url} />
        </div>
      </article>
      <div className="newsletter-mast">
        <svg aria-hidden="true" className="envelope" viewBox="0 0 104 88">
          <path d="M2 36L51 1L102 36V86H2Z" fill="var(--plum)" />
          <g className="letter">
            <path d="M15 62V12H88V62L51 74Z" fill="var(--corn)" stroke="var(--plum)" strokeWidth={4} />
            <path d={kernel} transform="translate(42 24) scale(.19 .2)" fill="var(--plum)" />
            <path
              d={kernel}
              transform="translate(19 30) rotate(-32 10 8) scale(.18 .19)"
              fill="var(--plum)"
            />
            <path
              d={kernel}
              transform="translate(66 30) rotate(32 10 8) scale(.18 .19)"
              fill="var(--plum)"
            />
          </g>
          <path d="M2 36L52 65L102 36V86H2Z" fill="var(--chile)" stroke="var(--plum)" strokeWidth={4} />
          <path d="M3 85L41 59M63 59L101 85" stroke="var(--plum)" strokeWidth={4} />
        </svg>
        <div>
          <p className="eyebrow">Newsletter de Isaí</p>
          <h3>{name}</h3>
        </div>
        <External url={url} label="Suscribirme en LinkedIn" context={name} />
      </div>
    </div>
  )
}

export function Articles() {
  const list = publications.filter((item) => item.link || item.paragraphs?.length)
  return (
    <section className="articles paper" id="articulos" aria-labelledby="articles-title" tabIndex={-1}>
      <Newsletter />
      {list.length > 0 && (
        <div className="clippings">
          <div className="clippings-title">
            <h3>
              Archivo <em>de Isaí</em>
            </h3>
          </div>
          <div>
            {list.map((item) => (
              <PublicationRow key={item.title} item={item} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export function Academy({ ask }: { ask: () => void }) {
  const hasDates = courses.some((c) => c.date)
  return (
    <section id="aprende" className="academy" aria-labelledby="training-title" tabIndex={-1}>
      <div className="teacher">
        <h2 id="training-title" className="teacher-title">
          Aprende{' '}
          <em>
            con Isaí
            <svg aria-hidden="true" viewBox="0 0 470 42">
              <path d="M1 27Q209 -12 469 14Q225 11 5 41Z" />
            </svg>
          </em>
        </h2>
        <InstructorPrint />
      </div>
      <div className="catalog">
        <div className="catalog-label">
          <span className="eyebrow">Academia INDERS</span>
          <span>Cursos en línea</span>
        </div>
        <ul>
          {courses.map(({ title, goal, hours, date, url, extra }) => (
            <li key={title} className="program">
              <div className="program-heading">
                <h3>{title}</h3>
                <span>{hours} horas</span>
              </div>
              <p>{goal}</p>
              <div className="program-options">
                {date && <span>{date}</span>}
                <External label="Ver curso" url={url} context={title} />
                {extra?.url && <External label={extra.title} url={extra.url} context={title} />}
              </div>
            </li>
          ))}
        </ul>
        <div className="ask-course">
          <span>{hasDates ? '¿Tienes dudas sobre un curso?' : 'Próximas fechas por confirmar'}</span>
          <button className="editorial-action" onClick={ask} aria-haspopup="dialog">
            {hasDates ? 'Preguntar por un curso' : 'Pedir fechas'} <Arrow angle={-45} />
          </button>
        </div>
      </div>
    </section>
  )
}
