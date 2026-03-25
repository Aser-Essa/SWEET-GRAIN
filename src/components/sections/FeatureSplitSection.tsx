
import React, { useRef } from 'react';
import { Link } from 'react-router';
import { BakeBoardItem } from '@/components/ui/BakeBoardItem';
import { products } from '@/lib/data/products';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { gsap, useGSAP } from '@/lib/gsap-config';

export function FeatureSplitSection() {
  const bakeBoardProducts = products.slice(0, 2);
  const sectionRef = useRef<HTMLElement>(null);
  
  // Refs for animations
  const leftColRef = useRef<HTMLDivElement>(null);
  const centerColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
      }
    });

    // 1. Left Column
    gsap.set('.bakeboard-item', { x: -60, opacity: 0 });
    tl.to('.bakeboard-item', {
      x: 0,
      opacity: 1,
      stagger: 0.15,
      ease: 'power3.out',
      duration: 0.6
    }, 0);

    // 2. Center Column
    gsap.set('.croissant-img', { scale: 0.7, rotation: -8, opacity: 0 });
    gsap.set('.now-baking-pill', { y: 20, opacity: 0 });

    tl.to('.croissant-img', {
      scale: 1,
      rotation: 0,
      opacity: 1,
      duration: 1.0,
      ease: 'back.out(1.2)'
    }, 0.2)
    .to('.now-baking-pill', {
      y: 0,
      opacity: 1,
      duration: 0.5,
      ease: 'power2.out'
    }, 0.5);

    // 3. Right Column
    gsap.set('.quick-sell-card', { x: 80, opacity: 0 });
    gsap.set('.quick-sell-img', { scale: 0.8 });

    tl.to('.quick-sell-card', {
      x: 0,
      opacity: 1,
      duration: 0.7,
      ease: 'power3.out'
    }, 0.3)
    .to('.quick-sell-img', {
      scale: 1,
      duration: 0.8,
      ease: 'power2.out'
    }, 0.4);

  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="w-full border-b-[6px] border-dark bg-parchment overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 items-start relative">
          
          {/* Column 1 - Bakeboard */}
          <div ref={leftColRef} className="col-span-1 flex flex-col h-full md:pr-8 md:border-r border-dark/10">
            <div className="flex justify-between items-end mb-10 w-full">
              <AnimatedHeading 
                text="Bakeboard" 
                splitBy="chars" 
                className="font-display text-dark text-xl uppercase tracking-wider" 
                delay={0} 
              />
              <Link to="/menu" className="font-body text-rust text-sm hover:text-brown transition-colors">
                Treats All →
              </Link>
            </div>
            
            <div className="flex flex-col gap-2 w-full">
              {bakeBoardProducts.map((p) => (
                <div key={p.id} className="bakeboard-item will-change-transform">
                  <BakeBoardItem 
                    name={p.name}
                    description={p.description}
                    price={p.price}
                    image={p.image}
                  />
                </div>
              ))}
            </div>
          </div>
          
          {/* Column 2 - Croissant Feature */}
          <div ref={centerColRef} className="col-span-1 flex flex-col items-center text-center h-full md:px-6 relative">
            <div className="inline-flex border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-muted mb-6 bg-cream/50">
              Croissant
            </div>
            
            <AnimatedHeading 
              text="SOFT ON THE INSIDE, WOW ON THE OUTSIDE" 
              splitBy="lines" 
              className="font-display text-3xl md:text-[32px] text-dark leading-tight mb-8 px-4" 
              delay={0.1} 
            />
            
            <div className="relative w-full aspect-square max-w-[280px] mx-auto mt-auto">
              {/* Image in a basket-like organic shape */}
              <div className="absolute inset-0 rounded-full overflow-hidden shadow-xl border-8 border-cream">
                <img loading="lazy" 
                  src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600"
                  alt="Croissant basket" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
                  className="croissant-img object-cover will-change-transform"
                />
              </div>
              
              <div className="now-baking-pill absolute -bottom-4 right-0 bg-cream border border-rust/20 text-rust font-body text-xs px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2 will-change-transform">
                <span>🔥</span> Now Baking
              </div>
            </div>
          </div>
          
          {/* Column 3 - Quick Sell */}
          <div ref={rightColRef} className="col-span-1 flex flex-col h-full md:pl-8 md:border-l border-dark/10 justify-center">
            <div className="quick-sell-card bg-white rounded-[32px] p-8 shadow-md border border-dark/5 flex flex-col items-center text-center group will-change-transform">
              <div className="relative w-32 h-32 rounded-full overflow-hidden mb-6 shadow-inner border-4 border-cream">
                <img loading="lazy" 
                  src="https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400"
                  alt="Chocolate chip cookies" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
                  className="quick-sell-img object-cover will-change-transform"
                />
              </div>
              
              <h3 className="font-display text-xl text-dark leading-tight tracking-wide uppercase mb-6">
                SOFT, SWEET, AND GONE IN SECONDS
              </h3>
              
              <Link to="/cookies" className="font-body text-rust font-medium border-b border-rust pb-0.5 hover:text-brown hover:border-brown transition-colors">
                Grab Yours ↗
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
