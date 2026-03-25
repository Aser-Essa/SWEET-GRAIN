
import React, { useRef } from 'react';
import { Link } from 'react-router';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { gsap, useGSAP } from '@/lib/gsap-config';

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const playBtnRef = useRef<HTMLDivElement>(null);
  const processRightRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    
    mm.add('(min-width: 320px)', () => {
      // 1. Chef Column
      gsap.set('.chef-img', { clipPath: 'inset(0 0 100% 0)' });
      gsap.set('.chef-text > *', { y: 30, opacity: 0 });

      // 2. Amber Card
      gsap.set('.amber-card', { scale: 0.85, opacity: 0 });
      gsap.set('.play-btn', { rotation: -180, scale: 0 });

      // 3. Process Right
      gsap.set('.process-label', { clipPath: 'inset(0 100% 0 0)' });
      gsap.set('.process-copy > *', { y: 30, opacity: 0 });

      // Master Scroll Timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          end: 'bottom 20%',
          toggleActions: 'play none none reverse'
        }
      });

      tl.to('.chef-img', {
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.9,
        ease: 'power4.out'
      }, 0)
      .to('.chef-text > *', {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.6,
        ease: 'power2.out'
      }, 0.4)
      .to('.amber-card', {
        scale: 1,
        opacity: 1,
        duration: 0.8,
        ease: 'back.out(1.1)'
      }, 0)
      .to('.play-btn', {
        rotation: 0,
        scale: 1,
        duration: 0.6,
        ease: 'back.out(1.5)'
      }, 0.3)
      .to('.process-label', {
        clipPath: 'inset(0 0% 0 0)',
        duration: 0.6,
        ease: 'power3.out'
      }, 0.2)
      .to('.process-copy > *', {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 0.6,
        ease: 'power2.out'
      }, 0.5);

      // Continuous Play Button Animation (Idle)
      gsap.to('.play-btn', {
        scale: 1.1,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
      
    });
  }, { scope: sectionRef });

  // Hover Interactions
  const handleAmberEnter = () => {
    gsap.to(playBtnRef.current, { scale: 1.2, backgroundColor: '#C84B2F', duration: 0.3 });
  };
  
  const handleAmberLeave = () => {
    gsap.to(playBtnRef.current, { scale: 1, backgroundColor: '#1F1E1C', duration: 0.3 });
  };

  return (
    <section ref={sectionRef} className="bg-cream w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-16 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        
        {/* Column 1 - Chef Spotlight */}
        <div className="col-span-1 flex flex-col pt-8">
          <div className="chef-img relative aspect-[4/5] w-[85%] rounded-[32px] overflow-hidden mb-6 bg-parchment ml-auto will-change-transform">
            <img loading="lazy" 
              src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800"
              alt="Arlene McCoy" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
              className="object-cover grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>
          <div className="chef-text pl-4 md:pl-[15%]">
            <h3 className="font-display text-[24px] tracking-wide text-dark uppercase mb-2 will-change-transform">ARLENE MCCOY</h3>
            <p className="font-body text-dark/80 text-[15px] leading-relaxed mb-4 max-w-[240px] will-change-transform">
              The hands behind every bake crafting flavor with passion
            </p>
            <div className="will-change-transform">
              <Link to="/bakery" className="font-body text-dark font-medium border-b border-dark/30 pb-0.5 hover:border-dark transition-colors inline-block text-[14px]" data-cursor="hover">
                Read More ↗
              </Link>
            </div>
          </div>
        </div>
        
        {/* Column 2 - Video/Highlight Card */}
        <div 
          onMouseEnter={handleAmberEnter}
          onMouseLeave={handleAmberLeave}
          className="amber-card col-span-1 bg-[#E8A820] rounded-[40px] p-8 flex flex-col items-center justify-between text-center relative group min-h-[480px] will-change-transform"
          data-cursor="image"
        >
          <div ref={playBtnRef} className="play-btn w-16 h-16 bg-dark rounded-full flex items-center justify-center shadow-xl mb-6 z-10 shrink-0 will-change-transform">
            <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-white border-b-[8px] border-b-transparent ml-1" />
          </div>
          
          <div className="z-10 relative mt-4">
            <h3 className="font-display text-[32px] md:text-[40px] text-dark uppercase tracking-wide leading-none mb-3">
              FRESHLY
            </h3>
            <p className="font-body text-dark/80 text-[15px]">
              Made daily for pure, honest flavor
            </p>
          </div>
          
          <div className="absolute inset-x-8 bottom-0 h-[280px] z-0 pointer-events-none">
            <img loading="lazy" 
              src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600"
              alt="Stacked artisan breads" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
              className="object-contain object-bottom transition-transform duration-700 group-hover:scale-110"
            />
          </div>
          
          <div className="absolute bottom-6 right-6 z-10">
            <span className="bg-dark text-white rounded-full px-4 py-1.5 font-body text-[12px]">
              #ArtisanBreads
            </span>
          </div>
        </div>
        
        {/* Column 3 - Process CTA */}
        <div ref={processRightRef} className="col-span-1 flex flex-col justify-center px-4 lg:px-8 mt-12 lg:mt-0">
          <div className="process-label inline-flex items-center border border-dark/20 bg-white/50 backdrop-blur-sm rounded-full px-4 py-2 text-[13px] font-body text-dark mb-8 w-fit will-change-transform">
            <span className="mr-2 opacity-70">🗓</span> Our Process
          </div>
          
          <AnimatedHeading 
            text="FRESHLY BAKED ALL DAY FOR WARM GOODNESS"
            splitBy="lines"
            delay={0.2}
            className="font-display text-[40px] lg:text-[48px] text-dark uppercase leading-[1.05] tracking-[-0.01em] mb-10 text-balance"
          />
          
          <div className="process-copy flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Link to="/order" 
              className="bg-rust text-white rounded-full px-8 py-4 font-body text-[16px] transition-colors hover:bg-brown whitespace-nowrap will-change-transform"
              data-cursor="hover"
            >
              🍰 Order Fresh
            </Link>
            <p className="font-body text-muted text-[14px] leading-relaxed max-w-[200px] will-change-transform">
              Made in small batches to keep every bite fresh and comforting
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
