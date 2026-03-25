
import React, { useRef } from 'react';
import { Link } from 'react-router';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { gsap, useGSAP } from '@/lib/gsap-config';

export function FeaturedProductCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  
  const labelRef = useRef<HTMLDivElement>(null);
  const textContentRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const parallaxImgRef = useRef<HTMLImageElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);

  useGSAP(() => {
    // Left Content Animation
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      }
    });

    gsap.set(labelRef.current, { x: -30, opacity: 0 });
    
    // Body Text + Button
    gsap.set('.body-content', { y: 40, opacity: 0 });
    gsap.set(buttonRef.current, { y: 40, opacity: 0 });

    tl.to(labelRef.current, {
      x: 0,
      opacity: 1,
      duration: 0.6,
      ease: 'power3.out'
    }, 0);

    tl.to('.body-content', {
      y: 0,
      opacity: 1,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power2.out'
    }, 0.6);
    
    // Explicitly cast to remove undefined TS errors
    tl.to(buttonRef.current as Element, {
      y: 0,
      opacity: 1,
      duration: 0.6,
      ease: 'power2.out'
    }, 0.7);

    // Right Image Animation (Parallax + Enter)
    if (imageContainerRef.current) {
      gsap.fromTo(imageContainerRef.current, 
        { scale: 0.85, rotation: -15, opacity: 0 },
        { 
          scale: 1, 
          rotation: 0, 
          opacity: 1, 
          duration: 1.1, 
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    }

    // Image Parallax Scrub
    gsap.to(parallaxImgRef.current, {
      y: -80,
      ease: 'none',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5
      }
    });

  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="bg-rust w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-16 md:py-24 text-white overflow-hidden relative">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
        
        {/* Left Content */}
        <div ref={textContentRef} className="z-10 flex flex-col items-start">
          <div ref={labelRef} className="inline-flex items-center border border-white/20 rounded-full px-4 py-1.5 text-[12px] font-body text-white mb-8 bg-white/10 backdrop-blur-sm will-change-transform">
            <span className="mr-2">✨</span> Signature Pastry
          </div>

          <AnimatedHeading 
            text="WARM AND FRESH ALL DAY LONG"
            splitBy="words"
            delay={0.2}
            className="font-display text-[48px] md:text-[64px] lg:text-[72px] uppercase leading-[0.95] tracking-[-0.02em] mb-8"
          />

          <p className="body-content font-body text-white/80 text-[16px] md:text-[18px] leading-relaxed mb-10 max-w-[420px] will-change-transform">
            Flaky, buttery, and utterly irresistible. Our classic croissants are baked fresh every two hours from open to close. 
          </p>

          <Link 
            ref={buttonRef}
            href="/menu" 
            className="bg-white text-rust rounded-full px-8 py-4 font-body text-[16px] font-bold transition-transform hover:scale-105 will-change-transform inline-block group"
            data-cursor="hover"
          >
            View Full Menu
          </Link>
        </div>

        {/* Right Image Container */}
        <div className="z-10 relative flex justify-center md:justify-end">
          <div ref={imageContainerRef} className="relative w-full aspect-square max-w-[500px] will-change-transform" data-cursor="image">
             {/* Offset Decorative Circle */}
             <div className="absolute top-8 -right-8 w-full h-full rounded-full border border-white/20 z-0"></div>
             
             {/* Main Image */}
             <div className="relative w-full h-full rounded-full overflow-hidden border-[12px] border-rust z-10 shadow-2xl bg-rust">
                <img loading="lazy" 
                  ref={parallaxImgRef}
                  src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800"
                  alt="Freshly baked croissants" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
                  className="object-cover scale-[1.2] will-change-transform" /* scaled up slightly to allow parallax room */
                />
             </div>
          </div>
        </div>

      </div>

      {/* Background Decor */}
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-white/5 blur-3xl rounded-full z-0 pointer-events-none"></div>
    </section>
  );
}
