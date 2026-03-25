import { gsap } from 'gsap'
import { ScrollTrigger, SplitText, Flip } from 'gsap/all'
import { useGSAP } from '@gsap/react'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP)
  
  // Apply lag smoothing for Lenis support
  gsap.ticker.lagSmoothing(0)
}

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP }
