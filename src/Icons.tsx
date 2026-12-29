const ink = {
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
} as const
export function Arrow({ angle = 0, size = 22 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="-13 -13 26 26">
      <path d="M-11 0H11M2 -9L11 0L2 9" transform={'rotate(' + angle + ')'} {...ink} />
    </svg>
  )
}
export function Search({ size = 24 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="-13 -13 26 26">
      <path d="M5 5L11 11M6.75 -1.9A8.65 8.65 0 1 0 -10.55 -1.9A8.65 8.65 0 0 0 6.75 -1.9Z" {...ink} />
    </svg>
  )
}
export const kernel = 'M2 23C7 5 31 0 51 0C75 0 94 6 99 23C104 44 83 88 52 90C25 91 -5 46 2 23Z'
export function Grain({ paused = true }) {
  return (
    <svg width="100%" height="100%" aria-hidden="true" className="grain" viewBox="0 0 100 100">
      <path d={kernel} fill="var(--grain-fill,var(--corn))" transform="translate(5 100) rotate(-90)" />
      <path
        fill="var(--grain-ink,var(--plum))"
        d={
          paused
            ? 'M39 34Q39 30 43 32L68 48Q71 50 68 52L43 68Q39 70 39 66Z'
            : 'M35 32h10v36H35ZM55 32H65V68H55Z'
        }
      />
    </svg>
  )
}
export function Headphones() {
  return (
    <svg width="24" height="24" aria-hidden="true" viewBox="-13 -13 26 26">
      <path
        {...ink}
        d="M-10 3V-2A10 10 0 0 1 10 -2V3M-10 1Q-10 -1 -8 -1H-5V9H-8Q-10 9 -10 6ZM10 1Q10 -1 8 -1H5V9H8Q10 9 10 6Z"
      />
    </svg>
  )
}
export function Waves() {
  return (
    <svg width="32" height="26" className="waves" viewBox="0 0 33 26" aria-hidden="true">
      {[7, 11, 5, 9, 6, 10, 5].map((h, i) => (
        <path
          key={i}
          d={'M' + (1.5 + i * 5) + ' ' + (13 - h) + 'v' + 2 * h}
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          style={{ animationDelay: i * -0.19 + 's' }}
        />
      ))}
    </svg>
  )
}
export function Skip({ back = false }) {
  return (
    <svg width="36" height="36" aria-hidden="true" viewBox="-21 -21 42 42">
      <path {...ink} d="M13 -10A16 16 0 1 0 16 0M13 -19V-10H4" transform={back ? 'scale(-1 1)' : ''} />
      <text fill="currentColor" x="0" y="5" textAnchor="middle" fontSize="14" fontWeight="700">
        15
      </text>
    </svg>
  )
}
export function Send() {
  return (
    <svg width="23" height="24" aria-hidden="true" viewBox="-13 -13 26 26">
      <path d="M0 3V-11M-5 -6L0 -11L5 -6M-5 -1H-9V11H9V-1H5" {...ink} />
    </svg>
  )
}
