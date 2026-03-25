import { useRef } from 'react'
import { gsap, useGSAP } from '@/lib/gsap-config'

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const viewTextRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const isDesktop = matchMedia('(min-width: 768px)').matches
    if (!isDesktop || 'ontouchstart' in window) return

    document.body.style.cursor = 'none'

    const dot = dotRef.current
    const ring = ringRef.current
    const viewText = viewTextRef.current
    
    if (!dot || !ring || !viewText) return

    // Use top/left quick setters for the dot (instant, zero lag)
    const setDotX = gsap.quickSetter(dot, "left", "px")
    const setDotY = gsap.quickSetter(dot, "top", "px")

    // Track mouse position for the ring's lagging tween
    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 }

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY

      // Dot follows instantly
      setDotX(e.clientX)
      setDotY(e.clientY)

      // Ring follows with a slight delay
      gsap.to(ring, { left: e.clientX, top: e.clientY, duration: 0.15, ease: 'power2.out', overwrite: 'auto' })
    }

    // Handle interactive states via data-cursor attribute delegation
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const cursorTarget = target.closest('[data-cursor]')
      
      const type = cursorTarget ? cursorTarget.getAttribute('data-cursor') : 'default'

      switch (type) {
        case 'hover':
          gsap.to(dot, { scale: 0, opacity: 0, duration: 0.3, ease: 'power2.out' })
          gsap.to(ring, { scale: 2.5, backgroundColor: 'rgba(200, 75, 47, 0.2)', borderColor: '#C84B2F', duration: 0.3, ease: 'power2.out' })
          viewText.textContent = ''
          break
        case 'image':
          gsap.to(dot, { scale: 0, opacity: 0, duration: 0.4, ease: 'power3.out' })
          gsap.to(ring, { width: 80, height: 80, scale: 1, backgroundColor: 'rgba(20, 20, 20, 0.8)', borderColor: 'transparent', color: '#fff', duration: 0.4, ease: 'power3.out' })
          viewText.textContent = 'VIEW'
          break
        case 'drag':
          gsap.to(dot, { scale: 0, opacity: 0, duration: 0.4, ease: 'power3.out' })
          gsap.to(ring, { width: 100, height: 100, scale: 1, backgroundColor: 'rgba(217, 119, 6, 0.9)', borderColor: 'transparent', color: '#fff', duration: 0.4, ease: 'power3.out' })
          viewText.textContent = 'DRAG'
          break
        default:
          gsap.to(dot, { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' })
          gsap.to(ring, { width: 40, height: 40, scale: 1, backgroundColor: 'transparent', borderColor: '#1F1E1C', color: 'transparent', duration: 0.3, ease: 'power2.out' })
          viewText.textContent = ''
      }
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseover', onMouseOver)

    return () => {
      document.body.style.cursor = 'auto'
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseover', onMouseOver)
    }
  }, [])

  return (
    <>
      <div 
        ref={dotRef} 
        className="fixed z-[9999] pointer-events-none hidden md:block rounded-full bg-rust"
        style={{ width: 8, height: 8, willChange: 'left, top', transform: 'translate(-50%, -50%)' }}
      ></div>
      <div 
        ref={ringRef} 
        className="fixed z-[9998] pointer-events-none hidden md:flex items-center justify-center rounded-full border-2 border-dark overflow-hidden"
        style={{ width: 40, height: 40, willChange: 'left, top, width, height', transform: 'translate(-50%, -50%)' }}
      >
        <span ref={viewTextRef} className="font-dm-sans text-[12px] uppercase leading-none text-white absolute"></span>
      </div>
    </>
  )
}

