
import React, { useRef } from 'react'
import { gsap, SplitText, useGSAP } from '@/lib/gsap-config'

type Props = {
  text: string
  splitBy?: 'chars' | 'words' | 'lines'
  delay?: number
  className?: string
  as?: React.ElementType
}

export function AnimatedHeading({ text, splitBy = 'lines', delay = 0, className = '', as: Tag = 'h2' }: Props) {
  const containerRef = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (!containerRef.current) return

    // Pre-processing the SplitText
    const split = new SplitText(containerRef.current, { type: splitBy })
    const units = splitBy === 'chars' ? split.chars : splitBy === 'words' ? split.words : split.lines

    // Clip effect setup: Wrap elements in overflow hidden
    units.forEach((unit) => {
      const wrapper = document.createElement('div')
      wrapper.style.overflow = 'hidden'
      wrapper.style.display = 'inline-block'
      wrapper.style.verticalAlign = 'top'
      
      // Keep whitespace in words/chars alive
      if (splitBy === 'words') {
        const textContent = unit.textContent || ''
        if (textContent.trim() === '') return // skip pure whitespace nodes
      }

      unit.parentNode?.insertBefore(wrapper, unit)
      wrapper.appendChild(unit)
    })

    // Prepare initial state (moved out of view)
    gsap.set(units, { y: '110%' })

    // Build scroll trigger animation
    const staggerAmount = splitBy === 'chars' ? 0.025 : splitBy === 'words' ? 0.08 : 0.12

    gsap.to(units, {
      y: '0%',
      duration: 0.8,
      ease: 'power4.out',
      stagger: staggerAmount,
      delay: delay,
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top 85%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
      }
    })

    return () => {
      split.revert()
    }
  }, { scope: containerRef })

  return (
    <Tag ref={containerRef} className={className} style={{ willChange: 'transform' }} suppressHydrationWarning>
      {text}
    </Tag>
  )
}
