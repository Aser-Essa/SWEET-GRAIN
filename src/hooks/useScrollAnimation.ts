import { useEffect } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap-config'

export function useScrollAnimation(
  ref: React.RefObject<HTMLElement | null>,
  animationFn: (element: HTMLElement) => void,
  dependencies: any[] = []
) {
  useEffect(() => {
    if (!ref.current) return

    const element = ref.current

    // Set default ScrollTrigger config
    ScrollTrigger.defaults({
      start: 'top 85%',
      end: 'bottom 20%',
      toggleActions: 'play none none reverse'
    })

    const ctx = gsap.context(() => {
      animationFn(element)
    }, ref)

    return () => {
      ctx.revert()
    }
  }, [ref, ...dependencies]) // Re-run if dependencies change
}
