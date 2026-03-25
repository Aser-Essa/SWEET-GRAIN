
import React, { useRef } from 'react';
import { Link } from 'react-router';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { gsap, useGSAP } from '@/lib/gsap-config';

export function PatienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageCardRef = useRef<HTMLDivElement>(null);
  const storyOverlayRef = useRef<HTMLDivElement>(null);
  const rightContentRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    // Left image card
    gsap.from(imageCardRef.current, {
      y: 60,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });

    // Our story overlay card
    gsap.from(storyOverlayRef.current, {
      y: 40,
      opacity: 0,
      duration: 0.7,
      delay: 0.4,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });

    // Right text content
    const label = rightContentRef.current?.querySelector('.patience-label');
    const paragraphs = rightContentRef.current?.querySelectorAll('p');
    const ctaBtn = rightContentRef.current?.querySelector('.cta-btn');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: rightContentRef.current,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      }
    });

    if (label) {
      gsap.set(label, { clipPath: 'inset(0 100% 0 0)' });
      tl.to(label, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power3.out' });
    }

    if (paragraphs) {
      gsap.set(paragraphs, { y: 30, opacity: 0 });
      tl.to(paragraphs, { y: 0, opacity: 1, duration: 0.7, stagger: 0.2, ease: 'power2.out' }, '+=0.2');
    }

    if (ctaBtn) {
      gsap.set(ctaBtn, { scale: 0.8, opacity: 0 });
      tl.to(ctaBtn, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' }, '-=0.3');
    }

  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="bg-white w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-16 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        
        {/* Left: Image */}
        <div ref={imageCardRef} className="relative w-full aspect-[4/5] rounded-[40px] overflow-hidden order-last lg:order-none shadow-2xl will-change-transform">
          <img loading="lazy" 
            src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=800"
            alt="Artisan baker preparing dough" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
            className="object-cover transition-transform duration-1000 hover:scale-105"
          />
          
          <div ref={storyOverlayRef} className="absolute inset-x-8 bottom-8 bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-xl flex items-center justify-between will-change-transform">
            <div>
              <p className="font-body text-[12px] text-rust uppercase tracking-widest font-bold mb-1">Our Story</p>
              <h4 className="font-display text-dark text-xl">Baking since 2011</h4>
            </div>
            <Link to="/bakery"
              className="w-12 h-12 bg-dark rounded-full flex items-center justify-center hover:bg-rust transition-colors text-white"
              data-cursor="hover"
            >
              <span className="text-lg">↗</span>
            </Link>
          </div>
        </div>

        {/* Right: Content */}
        <div ref={rightContentRef} className="flex flex-col items-start pr-0 lg:pr-10">
          <div className="patience-label inline-flex items-center border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-dark mb-8 bg-parchment/50 will-change-transform">
            <span className="mr-2">🌾</span> The Artisan Way
          </div>

          <AnimatedHeading 
            text="PATIENCE IN EVERY SINGLE STEP"
            splitBy="lines"
            delay={0.2}
            className="font-display text-[48px] md:text-[64px] lg:text-[72px] text-dark uppercase leading-[0.95] tracking-[-0.02em] mb-8"
          />

          <p className="font-body text-muted text-[16px] leading-relaxed mb-6 max-w-[420px] will-change-transform">
            We believe that great bread takes time. Our sourdough starter has been nurtured for over a decade, and every loaf undergoes a 24-hour cold fermentation process.
          </p>

          <p className="font-body text-muted text-[16px] leading-relaxed mb-10 max-w-[420px] will-change-transform">
            This slow, natural process lets the wild yeast develop complex flavors and a beautiful, airy crumb that commercial yeast simply cannot match. It&apos;s a labor of love, and you can taste it in every bite.
          </p>

          <div className="cta-btn will-change-transform">
            <Link to="/bakery" 
              className="bg-rust text-white rounded-full px-8 py-4 font-body text-[16px] transition-colors hover:bg-brown inline-block"
              data-cursor="hover"
            >
              Read Our Story
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
