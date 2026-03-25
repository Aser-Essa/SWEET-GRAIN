
import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap-config';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';

const reviews = [
  {
    quote: "This sourdough has completely ruined me for every other bread. The crust is perfect, the crumb is airy, and the flavor is unlike anything I\u2019ve tasted. Worth every penny.",
    name: "Savannah Nguyen",
    role: "Regular Customer",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop"
  },
  {
    quote: "Ordered the tiered chocolate cake for my daughter\u2019s birthday. Every single guest asked where it was from. The layers were perfectly moist and the ganache was divine.",
    name: "Guy Hawkins",
    role: "Verified Buyer",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
  },
  {
    quote: "I come in every Saturday morning for the croissants. They\u2019re always warm, always flaky, and always perfect. Sweet Grain is the gold standard. Nothing comes close.",
    name: "Jenny Wilson",
    role: "Loyal Customer",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop"
  }
];

export function TestimonialsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const pill = sectionRef.current?.querySelector('.review-pill');
    const trustRow = sectionRef.current?.querySelector('.trust-row');
    const cards = sectionRef.current?.querySelectorAll('.review-card');

    // Set initial states
    if (pill) gsap.set(pill, { scale: 0, opacity: 0 });
    if (trustRow) gsap.set(trustRow, { y: 20, opacity: 0 });
    if (cards) gsap.set(cards, { y: 60, opacity: 0, rotateY: 6 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      }
    });

    // Pill pop
    if (pill) {
      tl.to(pill, {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        ease: 'back.out(2)'
      }, 0);
    }

    // AnimatedHeading handles its own animation, so we skip heading here

    // Trust row fade up
    if (trustRow) {
      tl.to(trustRow, {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: 'power3.out'
      }, 0.4);
    }

    // Cards stagger entrance
    if (cards) {
      tl.to(cards, {
        y: 0,
        opacity: 1,
        rotateY: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out'
      }, 0.5);
    }

  }, { scope: sectionRef });

  return (
    <section ref={sectionRef} className="bg-parchment border-t-4 border-b-4 border-dark py-24 md:py-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <span className="review-pill inline-flex border border-dark/20 rounded-full px-5 py-2 text-[13px] font-body text-muted mb-5 bg-white/40 backdrop-blur-sm will-change-transform">
            ★★★★★ Customer Reviews
          </span>

          <AnimatedHeading
            text="WHAT OUR CUSTOMERS SAY"
            splitBy="lines"
            delay={0.15}
            className="font-display text-4xl md:text-5xl lg:text-[56px] text-dark font-bold uppercase tracking-tight leading-[1.05] mb-8"
          />

          <div className="trust-row flex flex-wrap items-center justify-center gap-4 py-3 px-6 bg-white/50 border border-dark/5 rounded-full shadow-sm will-change-transform">
            <span className="font-body text-sm font-medium text-muted uppercase tracking-wider">
              Trustpilot
            </span>
            <div className="h-4 w-px bg-dark/10" />
            <div className="flex items-center gap-1.5">
              <span className="font-display text-2xl font-black text-dark">4.9</span>
              <span className="text-rust text-xl">★</span>
            </div>
            <div className="h-4 w-px bg-dark/10" />
            <span className="font-body text-[13px] text-muted font-medium">
              (2,400+ reviews)
            </span>
          </div>
        </div>

        {/* Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20" style={{ perspective: '1200px' }}>
          {reviews.map((review, i) => (
            <div
              key={i}
              className="review-card bg-white rounded-[28px] p-9 md:p-10 shadow-sm border border-dark/5 hover:-translate-y-3 hover:shadow-xl transition-all duration-500 group relative will-change-transform"
            >
              {/* Decorative top accent */}
              <div className="absolute top-0 left-10 right-10 h-1 bg-linear-to-r from-rust/0 via-rust/40 to-rust/0 rounded-b-full" />

              {/* Stars */}
              <div className="flex gap-1 mb-5">
                {[...Array(5)].map((_, idx) => (
                  <span key={idx} className="text-rust text-base">★</span>
                ))}
              </div>

              {/* Quote */}
              <p className="font-body text-[15px] lg:text-base text-dark/85 italic leading-[1.75] line-clamp-4">
                &ldquo;{review.quote}&rdquo;
              </p>

              {/* Author */}
              <div className="mt-8 pt-7 border-t border-dark/8 flex items-center gap-4">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-parchment shadow-sm shrink-0">
                  <img loading="lazy"
                    src={review.avatar}
                    alt={review.name} style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
                    unoptimized
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="flex flex-col">
                  <h4 className="font-body text-sm font-bold text-dark tracking-wide">
                    {review.name}
                  </h4>
                  <span className="font-body text-[11px] text-muted uppercase tracking-[0.15em] font-medium mt-0.5">
                    {review.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
