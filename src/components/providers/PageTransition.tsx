import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router';
import { gsap } from '@/lib/gsap-config'

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = useLocation().pathname
  const prevPathname = useRef(pathname)
  const [displayChildren, setDisplayChildren] = useState(children)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)

  // Keep displayChildren in sync when not transitioning
  useEffect(() => {
    if (!isTransitioning) {
      setDisplayChildren(children)
    }
  }, [children, isTransitioning])

  // Run transition only on actual route changes
  useEffect(() => {
    if (pathname === prevPathname.current) return
    prevPathname.current = pathname

    if (!overlayRef.current || !logoRef.current) {
      setDisplayChildren(children)
      return
    }

    setIsTransitioning(true)

    const overlay = overlayRef.current
    const logo = logoRef.current

    const tl = gsap.timeline({
      onComplete: () => {
        // Swap content, then reveal
        setDisplayChildren(children)

        gsap.to(overlay, {
          scaleY: 0,
          transformOrigin: 'top',
          duration: 0.7,
          ease: 'power3.inOut',
          onComplete: () => setIsTransitioning(false)
        })

        gsap.to(logo, {
          opacity: 0,
          duration: 0.3,
          ease: 'power2.out'
        })
      }
    })

    // Phase 1: cover screen from bottom
    tl.set(overlay, { transformOrigin: 'bottom', scaleY: 0 })
      .set(logo, { opacity: 0 })
      .to(overlay, {
        scaleY: 1,
        duration: 0.7,
        ease: 'power3.inOut'
      })
      .to(logo, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out'
      }, '-=0.4')

    return () => {
      tl.kill()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return (
    <>
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[100] bg-dark flex items-center justify-center pointer-events-none"
        style={{ transform: 'scaleY(0)', transformOrigin: 'top', willChange: 'transform' }}
      >
        <div ref={logoRef} className="opacity-0">
          <img loading="lazy" src="/images/sweet-grain-logo-light.svg" alt="Sweet Grain" width={140} height={40} />
        </div>
      </div>
      {displayChildren}
    </>
  )
}
