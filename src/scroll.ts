import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)
let smooth: Lenis | undefined
export function smoothPage() {
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const scroll = new Lenis({
      lerp: 0.135,
      smoothWheel: true,
      overscroll: false,
      prevent: (el) => el.tagName === 'DIALOG' || el.tagName === 'TEXTAREA',
    })
    smooth = scroll
    const tick = (t: number) => scroll.raf(t * 1000)
    const sync = () => {
      if (document.querySelector('dialog[open]')) {
        if (!scroll.isStopped) scroll.stop()
      } else if (scroll.isStopped) scroll.start()
    }
    const dialog = new MutationObserver(sync)
    dialog.observe(document.body, { subtree: true, childList: true, attributeFilter: ['open'] })
    sync()
    // Recalcula el inicio del retrato y las ilustraciones cuando termina
    // el cambio de tamaño del reproductor, también al volver del archivo.
    let refresh: number
    const layout = new ResizeObserver(() => {
      clearTimeout(refresh)
      refresh = window.setTimeout(() => {
        scroll.resize()
        ScrollTrigger.refresh()
      }, 120)
    })
    layout.observe(document.getElementById('contenido')!)
    scroll.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    return () => {
      smooth = undefined
      dialog.disconnect()
      layout.disconnect()
      clearTimeout(refresh)
      gsap.ticker.remove(tick)
      scroll.destroy()
    }
  })
  return () => mm.revert()
}
export function scrollToSection(target: HTMLElement | number, immediate = false) {
  if (!smooth) {
    window.scrollTo(
      0,
      typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY,
    )
    return
  }
  // Al volver del archivo, la portada es más alta que la página anterior.
  // Actualiza el límite antes de calcular el destino de los enlaces del menú.
  smooth.resize()
  if (typeof target === 'number' || target.id !== 'isai' || immediate) {
    smooth.scrollTo(target, { immediate, force: true, duration: 0.92 })
    return
  }
  // Llegar a los perfiles y recorrerlos son dos gestos distintos.
  // Reservamos la mayor parte del tiempo para el diálogo. Se puede
  // interrumpir en cualquier punto con el trackpad, la rueda o el tacto.
  const remaining = target.getBoundingClientRect().top
  const stage = Math.max(0, target.closest('.host')!.getBoundingClientRect().top)
  const start = remaining > 0 ? Math.min(1, stage / remaining) : 0
  const take = start > 0 ? 0.24 : 0
  const duration =
    remaining < 0
      ? 0.9
      : start > 0
        ? 4.8
        : Math.max(0.8, (2.8 * remaining) / Math.max(target.offsetTop, 1))
  smooth.scrollTo(target, {
    force: true,
    duration,
    easing: (t) => {
      if (t < take) return start * (0.5 - 0.5 * Math.cos((Math.PI * t) / take))
      const u = (t - take) / (1 - take)
      // Una pausa suave con Isaí entre los dos perfiles.
      const ease = (x: number) => x * x * (3 - 2 * x)
      const progress = u < 0.5 ? 0.5 * ease(u * 2) : 0.5 + 0.5 * ease((u - 0.5) * 2)
      return start + (1 - start) * progress
    },
  })
}

// Una única escala de tiempo para el grano, los dos perfiles y la cámara.
// Los contornos y el recorte utilizan la misma silueta del botón de escucha.
export function hostAnimation(scope: HTMLElement) {
  const mm = gsap.matchMedia()
  mm.add(
    { active: '(prefers-reduced-motion: no-preference)', phone: '(max-width: 700px)' },
    (ctx) => {
      if (!ctx.conditions?.active) return
      const one = (selector: string) => scope.querySelector<HTMLElement>(selector)!
      const stage = one('.host-stage')
      const figures = one('.voices')
      const cue = one('.host-cue')
      const camera = one('.host-photo')
      const contours = Array.from(scope.querySelectorAll<SVGPathElement>('[data-contour]'))
      const iris = scope.querySelector<SVGPathElement>('[data-iris]')!
      const motion = { across: 0, tilt: 0, breath: 1, opening: 0, wide: 0, part: 0, rims: 0 }
      let w = 0,
        h = 0,
        y = 0,
        phone = false
      const measure = () => {
        w = stage.clientWidth
        h = stage.clientHeight
        phone = matchMedia('(max-width: 700px)').matches
        y =
          figures.offsetTop -
          (figures.offsetTop ? figures.offsetHeight / 2 : 0) +
          figures.offsetHeight * 0.47
      }
      const draw = () => {
        const { across, tilt, breath, opening, wide, part, rims } = motion
        const mid = Math.min(w * (phone ? 0.78 : 0.414), h * 0.95)
        const small = Math.min(w * 0.089, h * 0.142) * breath
        const gap = rims * mid * 0.052
        const x = w * (0.5 + across)
        const centerY = y + ((phone ? w * 0.67 : h * 0.49) - y) * opening
        const final = Math.hypot(w, h) * 2.38
        const size = small + (mid - small) * opening + (final - mid) * wide
        const path = (node: SVGPathElement, width: number) => {
          // Coordenadas normalizadas compartidas por el SVG y clipPath.
          node.setAttribute(
            'transform',
            'translate(' +
              x / w +
              ' ' +
              centerY / h +
              ') scale(' +
              width / (100 * w) +
              ' ' +
              width / (100 * h) +
              ') rotate(' +
              tilt +
              ') translate(-50 -45)',
          )
        }
        contours.forEach((el, i) => path(el, size + (4 - i) * gap))
        path(iris, Math.max(0.01, (size - gap) * Math.min(1, opening * 2.7)))
        const dx = phone ? -0.05 * w : -0.23 * w
        const dy = centerY - (phone ? w * 0.41 : h * 0.36) - mid * 0.052
        camera.style.transform =
          'translate3d(' +
          dx * (1 - part) +
          'px,' +
          dy * (1 - part) +
          'px,0) scale(' +
          (1 - (phone ? 0.17 : w / h < 1.4 ? 0.28 : 0.085) * (1 - part)) +
          ')'
      }
      measure()
      scope.dataset.animated = ''
      draw()
      const tl = gsap.timeline({
        onUpdate: draw,
        defaults: { ease: 'sine.inOut' },
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          endTrigger: one('.host-anchor'),
          end: 'top top',
          scrub: 0.52,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
          onRefresh: () => {
            measure()
            draw()
          },
        },
      })
      // Los labios se acercan al grano antes de abrir el encuadre.
      const faces = [one('.left-voice'), one('.right-voice')]
      tl.to(one('.voice-lines'), { yPercent: 110, duration: 0.21 }, 0.5)
      const distance = (i: number) => (i === 0 ? -1 : 1)
      tl.to(motion, { across: -0.036, tilt: -18, breath: 0.86, duration: 0.078 }, 0)
        .to(motion, { across: 0.042, tilt: 19, breath: 1.12, duration: 0.102 }, 0.078)
        .to(motion, { across: 0, tilt: -7, breath: 1, duration: 0.092 }, 0.18)
        .to(cue, { autoAlpha: 0, y: 32, duration: 0.124 }, phone ? 0.55 : 0.135)
        .to(
          faces,
          {
            xPercent: (i) => distance(i) * (phone ? 26 : 39),
            yPercent: () => (phone ? -74 : 0),
            scale: 1.045,
            duration: 0.29,
          },
          0.174,
        )
        .to(motion, { rims: 1, duration: 0.19 }, 0.213)
        .to(motion, { opening: 1, duration: 0.24 }, 0.217)
        .to(motion, { tilt: 5, duration: 0.245 }, 0.272)
        .to(motion, { tilt: -5, duration: 0.29 }, 0.52)
        .to(motion, { part: 1, duration: 0.235 }, 0.58)
        .to(faces, { xPercent: (i) => distance(i) * 105, scale: 1.12, duration: 0.226 }, 0.57)
        .to(motion, { wide: 1, duration: 0.29, ease: 'power1.in' }, 0.581)
        .to(motion, { rims: 0, duration: 0.12 }, 0.77)
        .fromTo(
          one('.host-text'),
          { y: 36, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.135 },
          0.739,
        )
        .fromTo(one('h2 svg'), { scaleX: 0 }, { scaleX: 1, duration: 0.095 }, 0.823)
        .set(motion, { wide: 1 }, 1)
      return () => {
        delete scope.dataset.animated
        camera.style.removeProperty('transform')
      }
    },
    scope,
  )
  return () => mm.revert()
}

// Las ilustraciones siguen la entrada de la sección sin fijar la página.
export function printMotion(scope: HTMLDivElement) {
  const mm = gsap.matchMedia()
  mm.add(
    '(prefers-reduced-motion: no-preference)',
    () => {
      const nib = scope.querySelector<SVGGElement>('.ink-tool')
      const lines = scope.querySelectorAll<SVGPathElement>('.ink-furrows path')
      let syncPen: (() => void) | undefined
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scope,
          start: 'top 96%',
          end: 'center 66%',
          onRefresh: () => syncPen?.(),
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
        defaults: { ease: 'power1.out' },
      })
      if (nib) {
        const path = lines[0]
        const length = path.getTotalLength()

        const write = () => {
          const position = 1 - 0.32 * (1 - Math.min(1, timeline.time())) ** 2
          const { x, y } = path.getPointAtLength(length * position)
          nib.setAttribute(
            'transform',
            'translate(' + x + ' ' + y + ') rotate(' + (position - 1) * 24 + ')',
          )
          path.style.strokeDashoffset = String(1 - position)
        }
        syncPen = write
        write()
        const underline = scope.closest('.feature')!.querySelector('.headline svg')
        timeline
          .eventCallback('onUpdate', write)
          .from(Array.from(lines).slice(1), { strokeDashoffset: 1, stagger: 0.11, duration: 0.7 }, 0.17)
          .from(scope.querySelector('.ink-sparks'), { opacity: 0, duration: 0.18 }, 0.88)

        if (underline)
          timeline.from(
            underline,
            { scaleX: 0.04, transformOrigin: 'left center', duration: 0.74 },
            0.22,
          )
        const refresh = () => ScrollTrigger.refresh()
        const articles = scope.closest('.articles')!
        articles.addEventListener('toggle', refresh, true)
        return () => {
          articles.removeEventListener('toggle', refresh, true)
          nib.setAttribute('transform', 'translate(191 491)')
          path.style.removeProperty('stroke-dashoffset')
        }
      }
      timeline
        .from(scope.querySelector('.class-furrows g'), { y: 50, x: -36, duration: 1 }, 0)
        .from(scope.querySelector('.instructor'), { yPercent: 7, duration: 1, ease: 'sine.out' }, 0)
        .from(
          scope.querySelector('.class-sparks'),
          { scale: 0, rotate: -18, transformOrigin: 'bottom center', duration: 0.38 },
          0.56,
        )
        .from(
          scope.closest('.academy')!.querySelector('.teacher-title svg'),
          { scaleX: 0.2, transformOrigin: 'left center', duration: 0.64 },
          0.05,
        )
    },
    scope,
  )
  return () => mm.revert()
}
