import Lenis from 'lenis'
import { useEffect } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useIsTouch, useReducedMotion } from './useMediaQuery'

gsap.registerPlugin(ScrollTrigger)

let activeLenis: Lenis | undefined

export const getLenis = () => activeLenis

export function useLenis() {
  const touch = useIsTouch()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (touch || reduced) {
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      // Never smooth touch input, even if this device also has a mouse.
      syncTouch: false,
      touchMultiplier: 1.6,
    })

    activeLenis = lenis

    // Drive Lenis from the GSAP ticker so Lenis, ScrollTrigger and every GSAP
    // tween resolve inside one rAF callback instead of competing for frames.
    const updatePhysics = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(updatePhysics)
    gsap.ticker.lagSmoothing(0)

    lenis.on('scroll', ScrollTrigger.update)
    ScrollTrigger.refresh()

    return () => {
      lenis.off('scroll', ScrollTrigger.update)
      gsap.ticker.remove(updatePhysics)
      lenis.destroy()
      activeLenis = undefined
    }
  }, [touch, reduced])
}
