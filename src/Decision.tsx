import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Arrow } from './Icons'
import { episodes } from './content'
import './decision.css'

const cases = [
  {
    name: 'En la parcela',
    text: 'Si la superficie se ve seca, ¿cuánta humedad queda a la altura de las raíces? ¿Cuándo se espera la próxima lluvia?',
  },
  {
    name: 'En las cuentas',
    text: '¿Cuánto cuesta bombear el agua y pagar la jornada? ¿Qué parte de la cosecha se pone en riesgo si esperas?',
  },
]

export function Palm() {
  return (
    <>
      <g fill="var(--plum)">
        <path d="M-20 602C108 581 107 562 174 512Q212 483 251 484H403Q443 485 441 520Q469 508 511 480L599 425C640 400 677 439 637 479L509 599C459 647 356 663 246 711Q214 725 192 750L95 858H-20Z" />
        <path d="M440 524 548 427Q579 400 601 430L500 523Z" />
        <path d="M385 517 468 441Q506 404 532 449L470 523Z" />
        <path d="M289 510 375 459Q414 436 446 468L386 522Z" />
      </g>
      <g className="palm-print" stroke="var(--cream)" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M278 481H401C454 481 458 544 392 555L321 567Q284 574 265 607" />
        <path d="M443 520Q476 509 519 478L599 425M532 444L481 489M450 459L423 484" />
        <path d="M-28 692Q61 615 160 620M-28 758Q67 644 180 649M-28 843Q63 682 199 677" />
      </g>
    </>
  )
}

// Un mismo gesto sostiene las dos lecturas. La gota se convierte en moneda.
function Etching({ ledger }: { ledger: boolean }) {
  const reduced = useReducedMotion()
  return (
    <svg
      className="etching"
      viewBox="0 0 680 810"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="none" stroke="var(--chile)" strokeWidth="30" className="field-lines">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => (
          <path
            key={n}
            d={
              'M-50 ' +
              (140 + 61 * n) +
              ' C 210 ' +
              (143 + 58 * n) +
              ' 244 ' +
              (-212 + 61 * n) +
              ' 755 ' +
              (-235 + 58 * n)
            }
          />
        ))}
      </g>
      <Palm />
      <g transform="translate(41 3) scale(.88)">
        <motion.g
          key={ledger ? 'peso' : 'agua'}
          initial={reduced ? false : { y: -44, opacity: 0, rotate: ledger ? -12 : 8 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.62, ease: [0.2, 0.75, 0.15, 1] }}
          style={{ transformOrigin: '350px 274px' }}
        >
          {ledger ? (
            <g>
              <circle cx="341" cy="276" r="148" fill="var(--plum)" />
              <circle
                cx="358"
                cy="276"
                r="141"
                fill="var(--corn)"
                stroke="var(--plum)"
                strokeWidth="12"
              />
              <circle cx="358" cy="276" r="109" fill="none" stroke="var(--plum)" strokeWidth="7" />
              <path
                d="M393 235C380 213 318 216 318 249C318 283 398 261 398 299C398 334 331 342 315 312 M357 198V355"
                fill="none"
                stroke="var(--plum)"
                strokeWidth="22"
              />
            </g>
          ) : (
            <g>
              <path
                d="M355 74C329 157 216 218 216 300C216 380 274 430 351 430C432 430 485 373 485 300C485 225 384 155 355 74Z"
                fill="var(--plum)"
              />
              <path
                d="M335 193C307 244 272 266 281 323C284 344 299 362 318 377C219 358 230 276 335 193Z"
                fill="var(--cream)"
              />
            </g>
          )}
          <g fill="var(--plum)">
            <path d="M174 233Q116 199 112 217Q105 239 174 233M197 185Q165 123 150 141Q135 158 197 185M191 284Q134 287 139 309Q146 323 191 284" />
            <path d="M541 276Q598 285 592 261Q584 242 525 276M518 220Q579 171 554 158Q533 145 503 220M537 331Q572 383 582 359Q587 338 521 331" />
          </g>
        </motion.g>
      </g>
    </svg>
  )
}
export function Decision() {
  const [view, setView] = useState(0)
  const ep = episodes.find((e) => e.status === 'published' && e.audio && e.slug === 'un-riego-mas')
  if (!ep) return null
  return (
    <section
      className="decision paper"
      id="decision"
      aria-labelledby="decision-title"
      tabIndex={-1}
      data-view={view}
    >
      <div className="block-print">
        <Etching ledger={view === 1} />
      </div>
      <div className="decision-copy">
        <div className="decision-kicker eyebrow">
          <span>¿Tú qué harías?</span>
          <span>Agua</span>
        </div>
        <h2 id="decision-title">
          ¿Regar hoy <em>o esperar?</em>
        </h2>
        <div className="view-switch" role="group" aria-label="Desde dónde mirar la decisión">
          {cases.map(({ name }, i) => (
            <button key={i} type="button" aria-pressed={i === view} onClick={() => setView(i)}>
              {name}
            </button>
          ))}
        </div>
        <p className="reading" aria-live="polite" aria-atomic="true">
          {cases[view].text}
        </p>
        <a className="related" href={'/episodios/' + ep.slug + '/'}>
          <span>
            <small className="eyebrow">Ver episodio</small>
            {ep.title}
          </span>
          <Arrow angle={-45} size={36} />
        </a>
      </div>
    </section>
  )
}
