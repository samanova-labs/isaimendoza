import { useEffect, useRef } from 'react'
import { photoSet } from './Hero'
import { kernel } from './Icons'

export function usePrintMotion() {
  const region = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let disposed = false
    let cleanup: (() => void) | undefined
    void import('./scroll').then(({ printMotion }) => {
      if (!disposed && region.current) cleanup = printMotion(region.current)
    })
    return () => {
      disposed = true
      cleanup?.()
    }
  }, [])
  return region
}

function Sparks() {
  return (
    <g fill="var(--chile)">
      {[-48, 0, 48].map((a, i) => (
        <g
          key={a}
          transform={
            'rotate(' +
            a +
            ') translate(0 -79) scale(' +
            (i === 1 ? '.35 .7' : '.28 .54') +
            ') translate(-50 -45)'
          }
        >
          <path d={kernel} />
        </g>
      ))}
    </g>
  )
}

// La parte baja de las hojas se afila hasta formar el plumín.
function MaizePen() {
  const cob = 'M-103 -254Q-146 -451 -63 -528Q-5 -578 59 -539Q141 -484 103 -253Z'
  return (
    <g transform="rotate(38)" className="maize-pen">
      <defs>
        <clipPath id="corn-print">
          <path d={cob} />
        </clipPath>
      </defs>
      <path d={cob} fill="var(--plum)" stroke="var(--plum)" strokeWidth={10} />
      <g clipPath="url(#corn-print)" fill="var(--corn)">
        {Array.from({ length: 7 }, (_, row) => (
          <g key={row} transform={'translate(0 ' + (-565 + row * 48) + ')'}>
            {[-2, -1, 0, 1, 2].map((column) => (
              <path
                key={column}
                transform={
                  'translate(' +
                  column * 48 +
                  ' ' +
                  Math.abs(column) * 5 +
                  ') rotate(' +
                  -column * 4 +
                  ')'
                }
                d="M-20 7Q-16 0 0 0Q20 0 20 11L19 32Q18 40 3 41Q-19 41 -20 33Z"
              />
            ))}
          </g>
        ))}
      </g>
      <g fill="var(--plum)">
        <path d="M-46 -120C-130 -186 -191 -290 -164 -447C-127 -342 41 -340 49 -124Z" />
        <path d="M-8 -129C-11 -348 94 -283 166 -473C201 -301 149 -203 46 -120Z" />
      </g>
      <path
        fill="var(--chile)"
        d="M-44 -129C-111 -212 -166 -276 -162 -431C-108 -322 -21 -344 1 -238Q-24 -192 -21 -130Z"
      />
      <path fill="var(--plum)" d="M-141 -365Q-61 -280 -39 -163Q-72 -277 -141 -365Z" />
      <path
        fill="var(--cream)"
        d="M151 -387Q147 -313 71 -237Q37 -198 29 -151C25 -261 123 -286 151 -387Z"
      />
      <path fill="var(--corn)" d="M157 -322Q152 -242 53 -165Q137 -259 157 -322Z" />
      <path d="M-42 -143H42L53 -87L0 0L-53 -87Z" fill="var(--plum)" />
      <path d="M-52 -124H52M-47 -109H47" stroke="var(--cream)" strokeWidth={7} />
      <path stroke="var(--cream)" strokeWidth={6} d="M0 -71V-3" />
      <circle cy="-66" r="11" fill="var(--cream)" />
    </g>
  )
}

// La moneda lleva la «a» de la firma. Las líneas de la manga siguen el surco.
function Exchange() {
  return (
    <g className="exchange">
      <g className="coin">
        <circle cx="338" cy="177" r="136" fill="var(--plum)" />
        <circle cx="338" cy="167" r="134" stroke="var(--plum)" strokeWidth="13" fill="var(--corn)" />
        <circle cx="338" cy="167" r="111" stroke="var(--plum)" strokeWidth="6" />
        <path
          transform="translate(258 99) scale(1.38)"
          fillRule="evenodd"
          fill="var(--plum)"
          d="M109 101 80 90C73 97 62 102 48 102C21 102 0 80 0 50C0 20 21 -2 48 -2C63 -2 74 4 80 13V0H109V101ZM54 20C38 20 27 33 27 50C27 67 39 80 55 80C67 80 72 76 72 70L71 65Q64 65 60 60Q64 58 71 59L72 54L79 53Q83 52 81 49L74 38Q68 20 54 20Z"
        />
      </g>
      <g transform="translate(495 134) rotate(71) scale(.86)">
        <Sparks />
      </g>
      <g transform="translate(182 164) rotate(-66) scale(.54)">
        <Sparks />
      </g>
      <g className="palm">
        <path
          d="M119 392L75 326C56 294 92 254 127 288L246 389Z"
          fill="var(--chile)"
          stroke="var(--plum)"
          strokeWidth="12"
        />
        <path d="M153 351L128 303C113 271 144 256 168 281L248 377Z" fill="var(--plum)" />
        <path
          d="M561 387C448 327 403 326 325 333L232 342C172 350 191 418 238 413L328 409C290 409 267 428 216 397L96 337C46 311 27 367 64 393L217 507Q249 531 293 532L424 527Q457 526 493 552Z"
          fill="var(--chile)"
          stroke="var(--plum)"
          strokeWidth={14}
          strokeLinejoin="round"
        />
        <path
          d="M210 404Q226 416 256 412L327 409Q369 408 399 444Q386 403 332 401L237 405Z"
          fill="var(--plum)"
        />
        <path d="M208 381Q210 362 221 362H252V383L209 386Z" fill="var(--cream)" />
        <path d="M485 566L557 355L761 418V660Z" fill="var(--plum)" />
        <path d="M583 384L517 573M614 396L547 585" stroke="var(--corn)" strokeWidth="13" />
        <path
          d="M641 404Q710 421 759 410M627 447Q710 465 759 454M612 490Q708 509 759 495M597 533Q689 553 759 539M583 576Q680 600 760 583"
          stroke="var(--cream)"
          strokeWidth="17"
        />
      </g>
    </g>
  )
}

// La mazorca reúne las dos voces de la portada en sus hojas.
function NativeMaize() {
  const cob = 'M242 446C212 355 207 158 266 64C309 -4 416 2 453 83C495 177 481 378 439 461Z'
  return (
    <g className="native-maize">
      <defs>
        <clipPath id="corn-ear">
          <path d={cob} />
        </clipPath>
        <clipPath id="husk">
          <path d="M42 222C181 273 250 183 333 341Q394 209 625 222C595 419 498 567 333 611C169 567 64 419 42 222Z" />
        </clipPath>
      </defs>
      <g className="cob">
        <path d={cob} fill="var(--plum)" stroke="var(--plum)" strokeWidth="12" />
        <g clipPath="url(#corn-ear)">
          {Array.from({ length: 8 }, (_, r) => (
            <g key={r} transform={'translate(349 ' + (55 * r + 19) + ')'}>
              {[-2, -1, 0, 1, 2].map((c) => (
                <path
                  key={c}
                  d="M-22 9Q-22 0 -8 0H10Q23 0 23 9L22 38Q22 47 10 47H-10Q-22 47 -22 38Z"
                  transform={'translate(' + c * 54 + ' ' + 9 * c * c + ') rotate(' + c * 4 + ')'}
                  fill={
                    ['var(--corn)', 'var(--chile)', 'var(--cream)', 'var(--corn)', 'var(--chile)'][
                      (3 + r * r + c + r) % 5
                    ]
                  }
                />
              ))}
            </g>
          ))}
        </g>
      </g>
      <g clipPath="url(#husk)">
        <path d="M12 137H651V620H12Z" fill="var(--plum)" />
        <image href="/marca/chile.svg" x="-39" y="220" width="372" height="392" />
        <image href="/marca/maiz.svg" x="333" y="220" width="372" height="392" />
        <path d={kernel} transform="translate(305 384) scale(.56)" fill="var(--cream)" />
      </g>
    </g>
  )
}

export function InkPrint({ edition }: { edition: 'pen' | 'exchange' | 'maize' }) {
  const ref = usePrintMotion()
  return (
    <div className="ink-print" data-cover={edition} ref={ref} aria-hidden="true">
      <svg viewBox="0 0 700 640" fill="none">
        <g className="cover-pen">
          {' '}
          <g className="ink-furrows">
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d="M750 370C567 302 451 565 191 491"
                transform={'translate(' + i * 18 + ' ' + i * 41 + ')'}
                pathLength={1}
                stroke={i < 2 ? 'var(--plum)' : 'var(--chile)'}
                strokeWidth={18}
                strokeLinecap="round"
              />
            ))}
          </g>
          <g className="ink-tool" transform="translate(191 491)">
            <g key={edition} className="pen-nod">
              <MaizePen />
            </g>
          </g>
          <g className="ink-sparks" transform="translate(144 466) rotate(-63) scale(.78)">
            <Sparks />
          </g>
        </g>
        {edition === 'exchange' && <Exchange />}
        {edition === 'maize' && <NativeMaize />}
      </svg>
    </div>
  )
}

// Recorte de DSC09758 en las coordenadas de la fotografía de 600 × 900.
const instructor =
  'M224 648L203 613L207 587L233 559L250 548L253 513L248 487L261 478L268 461L295 456L303 412L325 402L312 386L304 357L299 328L301 305L321 291L326 278L352 274L369 282L375 297L392 304L398 348L390 371L393 378L407 376L419 397L448 420L472 451L482 486L472 511L466 577L457 599L437 620L411 640Z'

export function InstructorPrint() {
  const ref = usePrintMotion()
  return (
    <div className="instructor-print" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 620 480" preserveAspectRatio="none" fill="none" className="class-furrows">
        <g stroke="var(--chile)" strokeWidth={24}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d="M-110 18C139 18 165 354 468 318"
              transform={'translate(' + -i * 22 + ' ' + i * 51 + ')'}
            />
          ))}
        </g>
      </svg>
      <div className="instructor">
        <svg className="instructor-frame" viewBox="0 0 600 900" fill="none">
          <defs>
            <clipPath id="instructor-crop" clipPathUnits="objectBoundingBox">
              <path d={instructor} transform="scale(.0016666667 .0011111111)" />
            </clipPath>
          </defs>
          <path d={instructor} stroke="var(--cream)" strokeWidth="12" />
        </svg>
        <img
          width={600}
          height={900}
          src="/fotos/58-900.webp"
          srcSet={photoSet(58)}
          sizes="(max-width:700px) 129vw, 85vw"
          loading="lazy"
          alt=""
        />
      </div>
      <svg className="class-sparks" viewBox="-120 -130 240 130" fill="none">
        <Sparks />
      </svg>
    </div>
  )
}
