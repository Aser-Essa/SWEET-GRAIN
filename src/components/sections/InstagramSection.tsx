
import React, { useRef } from 'react';
import { Link } from 'react-router';
import { InstagramGrid } from '@/components/ui/InstagramGrid';
import { instagramPosts } from '@/lib/data/instagramPosts';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { gsap, useGSAP } from '@/lib/gsap-config';

export function InstagramSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);

  useGSAP(() => {
    // Handle pill reveal
    gsap.from(pillRef.current, {
      scale: 0,
      opacity: 0,
      duration: 0.5,
      ease: 'back.out(2)',
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });

    // Follow Link expand line
    gsap.fromTo(linkRef.current, 
      { '--underline-width': '0%' },
      {
        '--underline-width': '100%',
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: linkRef.current,
          start: 'top 95%',
          toggleActions: 'play none none reverse'
        }
      }
    );

  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="bg-cream w-full px-6 md:px-10 lg:px-16 py-16 md:py-24 border-b-2 border-dark/10 overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        
        <div className="text-center mb-12">
          <div ref={pillRef} className="inline-flex items-center border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-dark mb-6 bg-white/50 will-change-transform">
            @sweetgrainbakery
          </div>
          <AnimatedHeading 
            text="FIND US ON INSTAGRAM"
            splitBy="chars"
            delay={0.1}
            className="font-display text-[40px] md:text-[56px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-4 text-balance"
          />
          <p className="font-body text-muted text-[15px] max-w-sm mx-auto">
            Share your sweet moments with us using the hashtag #SweetGrainMoments
          </p>
        </div>

        {/* Instagram Grid is standalone, but its hover interactions are integrated within itself.
            However, we can animate the wrapper if we want to add stagger. 
            The instructions say: "4 Instagram photos: staggered clipPath"
            Let's pass a wrapper class or handle it within the InstagramGrid.
         */}
        <div className="instagram-wrapper w-full relative">
          <InstagramGrid posts={instagramPosts} />
        </div>

        <div className="mt-12">
          <Link 
            ref={linkRef}
            href="#" 
            className="group flex items-center text-dark font-body text-sm font-medium pb-1 relative transition-colors hover:text-rust"
            style={{ '--underline-width': '100%' } as React.CSSProperties}
            data-cursor="hover"
          >
            Follow our journey ↗
            {/* Custom underline that animates over time */}
            <span 
              className="absolute bottom-0 left-0 h-[1px] bg-dark origin-left group-hover:bg-rust transition-colors duration-300" 
              style={{ width: 'var(--underline-width)' }}
            />
          </Link>
        </div>

      </div>
    </section>
  );
}
