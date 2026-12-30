import { useEffect, useRef, useState } from 'react'
import { episodes, youtube, type Episode } from './content'
import { type Player, Transport } from './Player'
import { Arrow, Grain, Search } from './Icons'
import './episodes.css'

function available(value?: string) {
  return Boolean(value?.trim() && value.trim() !== '[PENDIENTE]')
}

const topics = [...new Set(episodes.map(({ topic }) => topic).filter(available))]

function episodeLabel(episode: Episode) {
  if (episode.status === 'upcoming') return 'Próximamente'
  return [episode.number, episode.topic, episode.date].filter(available).join(' · ')
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

const catalog = episodes.map((episode) => ({
  episode,
  text: normalize(
    [
      episode.title,
      episode.number,
      episode.date,
      episode.status === 'upcoming' ? 'Próximamente' : 'Publicado',
      episode.topic,
      episode.question,
      episode.summary,
      episode.guest,
      episode.location,
    ]
      .filter(available)
      .join(' '),
  ),
}))

function IntroLink() {
  if (!youtube.introId) return null
  return (
    <a className="episode-intro-link" href="/#presentacion">
      Presentación del podcast · {youtube.introDuration} <Arrow angle={-45} size={19} />
    </a>
  )
}

function EpisodeRow({ episode, player }: { episode: Episode; player: Player }) {
  const playing = player.playing && player.episode.slug === episode.slug
  const playable = episode.status === 'published' && Boolean(player.url(episode))
  const label = playing ? 'Pausar' : 'Reproducir'
  return (
    <li className="episode-row" data-playable={playable}>
      <a href={'/episodios/' + episode.slug + '/'} className="episode-link">
        <img width="100" height="100" src={episode.cover} alt="" />
        <div>
          <p className="episode-label">{episodeLabel(episode)}</p>
          <h2>{episode.title}</h2>
        </div>
        {episode.status === 'upcoming' && <p className="episode-date editorial">{episode.date}</p>}
        <span className="episode-arrow" aria-hidden="true">
          <Arrow angle={-45} size={29} />
        </span>
      </a>
      {playable && (
        <button
          type="button"
          className="episode-play"
          aria-label={`${label} ${episode.title}`}
          onClick={() => player.toggle(episode)}
        >
          <Grain paused={!playing} />
        </button>
      )}
    </li>
  )
}

export function Archive({ search, player }: { search: boolean; player: Player }) {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (search) input.current?.focus()
  }, [search])

  const words = normalize(query).split(' ').filter(Boolean)
  const results = catalog.filter(
    ({ episode, text }) =>
      (!topic || episode.topic === topic) &&
      words.every((word) =>
        /^\d{1,3}$/.test(word) ? Number(episode.number) === Number(word) : text.includes(word),
      ),
  )

  function clearSearch() {
    setQuery('')
    input.current?.focus()
  }

  return (
    <section className="episode-archive" aria-labelledby="episode-list-title">
      <div className="episode-heading">
        <h1 id="episode-list-title">Episodios</h1>
        <div role="search" className="episode-search">
          <Search size={26} />
          <input
            ref={input}
            id="buscar"
            type="search"
            placeholder={topics.length ? 'Buscar por número, mes o tema' : 'Buscar por número o fecha'}
            aria-label="Buscar episodios por número, fecha, estado o palabra"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" onClick={clearSearch} aria-label="Borrar búsqueda">
              ×
            </button>
          )}
        </div>
      </div>
      {topics.length > 0 && (
        <div role="group" aria-label="Filtrar por tema" className="episode-filters">
          {['', ...topics].map((item) => (
            <button
              type="button"
              key={item}
              aria-pressed={topic === item}
              onClick={() => setTopic(item)}
            >
              {item || 'Todos'}
            </button>
          ))}
        </div>
      )}
      <p role="status" className="sr-only">
        {results.length === 1 ? '1 episodio encontrado' : `${results.length} episodios encontrados`}
      </p>
      {results.length > 0 ? (
        <ul className="episode-rows">
          {results.map(({ episode }) => (
            <EpisodeRow key={episode.slug} episode={episode} player={player} />
          ))}
        </ul>
      ) : (
        <div className="episode-empty">
          <p>No encontramos episodios para esa búsqueda.</p>
          <button
            type="button"
            onClick={() => {
              setTopic('')
              clearSearch()
            }}
          >
            Ver todos los episodios <Arrow size={20} />
          </button>
        </div>
      )}
      {!topic && !words.length && <IntroLink />}
    </section>
  )
}

function Reading({ name, text }: { name: string; text?: string }) {
  if (!available(text)) return null
  return (
    <details>
      <summary>{name}</summary>
      <p>{text}</p>
    </details>
  )
}

function EpisodeNotes({ episode }: { episode: Episode }) {
  const { question, summary, guest, location, transcript, sources } = episode
  const hasIntro = available(question) || available(summary)
  const hasMeta = available(guest) || available(location)
  if (!hasIntro && !hasMeta && !available(transcript) && !available(sources)) return null
  return (
    <section className="episode-notes" aria-label="Notas del episodio">
      {(hasIntro || hasMeta) && (
        <div className="episode-story">
          {hasIntro && (
            <>
              <p className="episode-label">La decisión</p>
              <div className="episode-intro">
                {available(question) && <h2>{question}</h2>}
                {available(summary) && <p>{summary}</p>}
              </div>
            </>
          )}
          {hasMeta && (
            <dl>
              {available(guest) && (
                <div>
                  <dt>Voces</dt>
                  <dd>{guest}</dd>
                </div>
              )}
              {available(location) && (
                <div>
                  <dt>Lugar</dt>
                  <dd>{location}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      )}
      <Reading name="Transcripción" text={transcript} />
      <Reading name="Fuentes y créditos" text={sources} />
      <a className="episode-all" href="/episodios/">
        Todos los episodios <Arrow size={21} />
      </a>
    </section>
  )
}

export function EpisodePage({ episode, player }: { episode: Episode; player: Player }) {
  const [first, ...rest] = episode.lines
  const emphasis = rest.join(' ')
  const upcoming = episode.status === 'upcoming'
  const index = episodes.findIndex(({ slug }) => slug === episode.slug)
  const neighbor = episodes[index + 1] ?? episodes[index - 1]
  return (
    <article className="episode-page">
      <div className="episode-feature">
        <img className="episode-art" width="504" height="504" src={episode.cover} alt="" />
        <div className="episode-nav">
          <a href="/episodios/">
            <Arrow size={21} angle={180} /> Episodios
          </a>
          <span className="episode-label">{episodeLabel(episode)}</span>
        </div>
        {upcoming ? (
          <>
            <div className="episode-announcement">
              <h1>{episode.title}</h1>
              <p className="editorial">{episode.date}</p>
              <IntroLink />
            </div>
            {neighbor && (
              <a className="episode-neighbor" href={'/episodios/' + neighbor.slug + '/'}>
                {neighbor.title} <Arrow size={24} angle={-45} />
              </a>
            )}
          </>
        ) : (
          <>
            <h1 data-long={first?.length > 15}>
              {first || episode.title} {emphasis && <em data-long={emphasis.length > 14}>{emphasis}</em>}
            </h1>
            {player.url(episode) && (
              <div className="episode-transport">
                <Transport player={player} episode={episode} />
              </div>
            )}
          </>
        )}
      </div>
      {!upcoming && <EpisodeNotes episode={episode} />}
    </article>
  )
}
