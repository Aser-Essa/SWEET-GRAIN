
import React, { useRef } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Play } from 'lucide-react';
import { gsap, SplitText, useGSAP } from '@/lib/gsap-config';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  
  const topPanelRef = useRef<HTMLDivElement>(null);
  const bottomPanelRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const chocCardRef = useRef<HTMLDivElement>(null);
  const centerImgContainerRef = useRef<HTMLDivElement>(null);
  const centerImgRef = useRef<HTMLImageElement>(null);
  const rightCardsRef = useRef<HTMLDivElement>(null);
  const crumbsRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    
    mm.add('(min-width: 320px)', () => {
      // 1. Initial styling guarantees
      gsap.set([topPanelRef.current, bottomPanelRef.current], { y: 0 });
      gsap.set('.gsap-navbar, .gsap-nav-item', { y: -80, opacity: 0 });
      gsap.set(pillRef.current, { clipPath: 'inset(0 100% 0 0)' });
      
      const splitHeading = new SplitText(headingRef.current, { type: 'lines' });
      gsap.set(splitHeading.lines, { y: 120, opacity: 0 });
      
      splitHeading.lines.forEach((line) => {
        const wrapper = document.createElement('div');
        wrapper.style.overflow = 'hidden';
        wrapper.style.display = 'inline-block';
        wrapper.style.verticalAlign = 'top';
        wrapper.style.width = '100%';
        line.parentNode?.insertBefore(wrapper, line);
        wrapper.appendChild(line);
      });

      const buttons = buttonsRef.current?.children ? Array.from(buttonsRef.current.children) : [];
      gsap.set(buttons, { y: 30, opacity: 0 });
      gsap.set(chocCardRef.current, { x: -40, opacity: 0 });
      
      gsap.set(centerImgContainerRef.current, { scale: 1.1, opacity: 0, clipPath: 'inset(0 0 100% 0)' });
      
      const cards = rightCardsRef.current?.children ? Array.from(rightCardsRef.current.children) : [];
      gsap.set(cards, { x: 60, opacity: 0 });
      
      const crumbs = crumbsRef.current?.children ? Array.from(crumbsRef.current.children) : [];
      gsap.set(crumbs, { opacity: 0 });

      // 2. Master timeline
      const tl = gsap.timeline();
      
      // STEP 1 — Curtain reveal (0s)
      tl.to(topPanelRef.current, { y: '-100%', duration: 1.0, ease: 'power4.inOut' }, 0)
        .to(bottomPanelRef.current, { y: '100%', duration: 1.0, ease: 'power4.inOut' }, 0);
        
      // STEP 2 — Navbar drops in (0.3s after start)
      tl.to('.gsap-navbar, .gsap-nav-item', { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, 0.3);
      
      // STEP 3 — Hero label pill (0.8s)
      tl.to(pillRef.current, { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'power3.out' }, 0.8);
      
      // STEP 7 — Center hero image (0.9s - order changed slightly to align to timeline visuals)
      tl.to(centerImgContainerRef.current, { scale: 1, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 1.0, ease: 'power4.out' }, 0.9);
      
      // STEP 4 — Hero heading (1.0s)
      tl.to(splitHeading.lines, { y: 0, opacity: 1, duration: 0.8, ease: 'power4.out', stagger: 0.12 }, 1.0);
      
      // STEP 8 — Right column cards (1.1s)
      tl.to(cards, { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.15 }, 1.1);

      // STEP 5 — Hero buttons (1.6s)
      tl.to(buttons, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.1 }, 1.6);
      
      // STEP 6 — Chocolate Bliss card (1.8s)
      tl.to(chocCardRef.current, { x: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.4)' }, 1.8);

      // Signature Detail: Floating Crumbs
      if (window.innerWidth >= 768) {
        tl.to(crumbs, {
          opacity: 1,
          duration: 1,
          stagger: 0.1,
          onComplete: () => {
            crumbs.forEach((crumb) => {
              gsap.to(crumb, {
                y: '+=15', x: '+=8', rotation: '+=20',
                duration: 2 + Math.random() * 2,
                repeat: -1, yoyo: true,
                ease: 'sine.inOut',
                delay: Math.random() * 2
              });
            });
          }
        }, 1.8);
      }

      // Parallax effects
      gsap.to(centerImgRef.current, {
        y: 60,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1
        }
      });
      
      gsap.to(headingRef.current, {
        y: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 2
        }
      });
      
      // Parallax Chef Photo
      const chefPhoto = document.querySelector('.chef-photo');
      if (chefPhoto) {
        gsap.to(chefPhoto, {
          y: -40,
          ease: 'none',
          scrollTrigger: {
            trigger: '.chef-photo-container',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2
          }
        });
      }

      // On scroll away, crumbs fade out
      gsap.to(crumbs, {
        opacity: 0,
        y: -40,
        stagger: 0.05,
        ease: 'power2.in',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'bottom 80%',
          toggleActions: 'play none none reverse'
        }
      });

      tl.add(() => {
        if (topPanelRef.current) topPanelRef.current.style.display = 'none';
        if (bottomPanelRef.current) bottomPanelRef.current.style.display = 'none';
      });

      return () => {
        splitHeading.revert();
      };
    });
  }, { scope: sectionRef });

  // Hover animations
  const handleButtonEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    gsap.to(e.currentTarget, { scale: 1.04, duration: 0.25, ease: 'power2.out' });
    const shimmer = document.createElement('div');
    shimmer.className = 'shimmer absolute inset-0 pointer-events-none rounded-md';
    shimmer.style.background = 'linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)';
    shimmer.style.zIndex = '1';
    e.currentTarget.appendChild(shimmer);
    gsap.fromTo(shimmer, { x: '-100%' }, { x: '200%', duration: 0.6, ease: 'power2.in', onComplete: () => shimmer.remove() });
  };
  
  const handleButtonLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    gsap.to(e.currentTarget, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
  };

  const handleCardEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, { y: -8, scale: 1.02, duration: 0.4, ease: 'power2.out' });
    const img = e.currentTarget.querySelector('img');
    if (img) gsap.to(img, { scale: 1.08, duration: 0.6, ease: 'power2.out' });
  };
  
  const handleCardLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, { y: 0, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
    const img = e.currentTarget.querySelector('img');
    if (img) gsap.to(img, { scale: 1, duration: 0.5, ease: 'power2.out' });
  };
  
  const handleChefMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const img = e.currentTarget.querySelector('img');
    if (img) gsap.to(img, { x: (mouseX - centerX) * -0.05, y: (mouseY - centerY) * -0.05, duration: 0.4, ease: 'power2.out' });
  };
  
  const handleChefLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const img = e.currentTarget.querySelector('img');
    if (img) gsap.to(img, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' });
  };

  return (
    <section ref={sectionRef} className="bg-cream w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-12 md:py-20 lg:py-24 relative overflow-hidden">
      
      {/* 1. Curtain Revealers */}
      <div ref={topPanelRef} className="fixed top-0 left-0 w-full h-[50vh] bg-cream z-[60] pointer-events-none origin-bottom will-change-transform" />
      <div ref={bottomPanelRef} className="fixed bottom-0 left-0 w-full h-[50vh] bg-cream z-[60] pointer-events-none origin-top will-change-transform" />
      
      {/* 2. Floating Bread Crumbs */}
      <div ref={crumbsRef} className="absolute inset-0 pointer-events-none z-0 hidden md:block" aria-hidden="true">
        {/* Generative crumbs scattered around */}
        <div className="absolute top-[10%] left-[8%] w-2 h-2 rounded-full bg-parchment/60" />
        <div className="absolute top-[25%] left-[45%] w-1.5 h-1.5 rounded-full bg-rust/30" />
        <div className="absolute top-[60%] left-[12%] w-2.5 h-2.5 rounded-full bg-parchment/80" />
        <div className="absolute top-[15%] right-[20%] w-1.5 h-1.5 rounded-full bg-[#D97706]/40" />
        <div className="absolute top-[70%] right-[30%] w-2 h-2 rounded-full bg-[#C84B2F]/30" />
        <div className="absolute bottom-[10%] right-[15%] w-2 h-2 rounded-full bg-parchment/70" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column (5/12) */}
          <div className="lg:col-span-5 flex flex-col items-start z-10">
            <div ref={pillRef} suppressHydrationWarning className="border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-dark mb-8 flex items-center bg-white/50 backdrop-blur-sm will-change-transform">
              <span className="mr-2">🍰</span> The gold standard in American baking
            </div>
            
            <h1 ref={headingRef} suppressHydrationWarning className="font-display text-[56px] md:text-[80px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-10 w-full max-w-[600px] will-change-transform">
              BAKED TO<br />
              DELIGHT SERVED<br />
              WITH <span className="inline-block relative w-[60px] h-[60px] md:w-[80px] md:h-[80px] -mb-2 md:-mb-4 mx-1 align-bottom bg-parchment rounded-full overflow-hidden"><img loading="lazy" src="https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=200" alt="cupcake" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} className="object-cover" /></span> LOVE
            </h1>
            
            <div ref={buttonsRef} className="flex flex-col sm:flex-row items-start sm:items-center gap-6 w-full mb-12">
              <Button 
                size="lg" 
                className="text-[16px] px-8 py-4 bg-rust text-white w-full sm:w-auto hover:bg-rust/90 relative overflow-hidden transition-none border-none group" 
                data-cursor="hover"
                onMouseEnter={handleButtonEnter}
                onMouseLeave={handleButtonLeave}
              >
                🍰 Grab a Bite
              </Button>
              
              <Link to="/bakery" className="flex items-center font-body text-dark transition-colors group" data-cursor="hover">
                <div className="w-12 h-12 rounded-full border border-dark/20 flex items-center justify-center mr-3 group-hover:border-rust transition-colors will-change-transform">
                  <Play size={16} className="ml-1" fill="currentColor" />
                </div>
                Our Story
              </Link>
            </div>
            
            <div 
              ref={chocCardRef} 
              className="flex items-center gap-4 bg-white/60 p-2 pr-6 rounded-xl border border-white backdrop-blur-md will-change-transform"
              data-cursor="image"
              onMouseEnter={handleCardEnter}
              onMouseLeave={handleCardLeave}
            >
              <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0">
                <img loading="lazy" src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=100" alt="Brownie" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} className="object-cover will-change-transform" />
              </div>
              <Link to="/menu" className="font-body text-dark text-sm hover:text-rust transition-colors flex items-center font-medium">
                Chocolate Bliss <span className="ml-1 opacity-50">↗</span>
              </Link>
            </div>
          </div>
          
          {/* Center Column (3/12) */}
          <div className="lg:col-span-4 relative h-[600px] w-full mt-10 lg:mt-0 order-first lg:order-none z-0">
            <div ref={centerImgContainerRef} className="absolute inset-x-8 lg:inset-x-0 inset-y-0 bg-[#F5D8C0] rounded-[32px] overflow-hidden shadow-2xl will-change-transform" data-cursor="image">
              <img loading="lazy" 
                ref={centerImgRef}
                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800"
                alt="Stacked artisan breads" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover object-center scale-[1.1] will-change-transform"
              />
            </div>
          </div>
          
          {/* Right Column (4/12) */}
          <div ref={rightCardsRef} className="lg:col-span-3 h-[600px] hidden lg:flex flex-col justify-between">
            {/* Chef Card */}
            <div 
              className="chef-photo-container flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm rounded-[32px] p-8 border border-white/60 text-center will-change-transform cursor-pointer"
              onMouseMove={handleChefMove}
              onMouseLeave={handleChefLeave}
              data-cursor="hover"
            >
              <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4 border-4 border-white shadow-sm">
                <img loading="lazy" src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&crop=face&fit=crop" alt="Chef Esther" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} className="chef-photo object-cover will-change-transform" />
              </div>
              <p className="text-2xl mb-2">👨‍🍳</p>
              <h3 className="font-display italic text-rust text-2xl tracking-wide">Esther Bastan</h3>
              <p className="font-body text-[13px] text-muted mt-2 uppercase tracking-widest">Master Baker</p>
            </div>
            
            {/* Freshly Baked Card */}
            <div 
              className="bg-white rounded-[32px] p-6 shadow-xl border border-parchment relative overflow-hidden group will-change-transform"
              data-cursor="image"
              onMouseEnter={handleCardEnter}
              onMouseLeave={handleCardLeave}
            >
              <div className="flex justify-between items-start mb-4 relative z-10">
                <p className="font-body text-[11px] text-rust uppercase tracking-widest font-bold">Daily Batch</p>
                <span className="text-lg">🥐</span>
              </div>
              <h3 className="font-display text-2xl text-dark leading-tight mb-6 relative z-10 w-3/4">
                FRESHLY BAKED<br />EVERY DAY
              </h3>
              <div className="relative w-full h-[180px] rounded-2xl overflow-hidden mt-auto">
                <img loading="lazy" 
                  src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400" 
                  alt="Bread basket" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} 
                  className="object-cover transition-transform duration-700 will-change-transform" 
                />
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
