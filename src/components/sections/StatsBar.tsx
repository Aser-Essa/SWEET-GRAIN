
import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap-config';

const stats = [
  { number: "50+", label: "Artisan Products" },
  { number: "20+", label: "Master Bakers" },
  { number: "4.9★", label: "Trustpilot Rating" },
  { number: "2011", label: "Baking Since" },
];

export function StatsBar() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const statNumbers = sectionRef.current?.querySelectorAll('.stat-number');
    const statLabels = sectionRef.current?.querySelectorAll('.stat-label');
    const dividers = sectionRef.current?.querySelectorAll('.stat-divider');

    if (!statNumbers || !statLabels) return;

    // Set initial states
    gsap.set(statNumbers, { y: 40, opacity: 0, scale: 0.8 });
    gsap.set(statLabels, { y: 20, opacity: 0 });
    if (dividers) gsap.set(dividers, { scaleY: 0, transformOrigin: 'top center' });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });

    // Animate dividers first
    if (dividers) {
      tl.to(dividers, {
        scaleY: 1,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out'
      }, 0);
    }

    // Animate numbers with a punchy entrance
    tl.to(statNumbers, {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.7,
      stagger: 0.1,
      ease: 'back.out(1.4)'
    }, 0.15);

    // Animate labels
    tl.to(statLabels, {
      y: 0,
      opacity: 1,
      duration: 0.5,
      stagger: 0.1,
      ease: 'power2.out'
    }, 0.35);

  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="bg-dark py-12 md:py-14 border-t-4 border-b-4 border-dark overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-16">
        <div className="grid grid-cols-2 md:grid-cols-4 relative">
          {stats.map((stat, i) => (
            <div key={i} className="relative flex flex-col items-center py-6 md:py-8 px-4 md:px-8 text-center">
              {/* Vertical divider (except first item per row) */}
              {i > 0 && (
                <div className="stat-divider absolute left-0 top-[20%] bottom-[20%] w-px bg-white/10 hidden md:block will-change-transform" />
              )}
              {/* Number with decorative underline accent */}
              <div className="relative">
                <span className="stat-number font-display text-[42px] md:text-5xl font-bold text-white tracking-tight block will-change-transform">
                  {stat.number}
                </span>
                <div className="w-8 h-0.5 bg-rust/60 mx-auto mt-2 rounded-full" />
              </div>
              <span className="stat-label font-body text-[11px] md:text-[13px] text-white/50 uppercase tracking-[0.2em] mt-3 will-change-transform">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
