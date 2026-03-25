
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Link } from 'react-router';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { products } from '@/lib/data/products';
import { gsap, useGSAP } from '@/lib/gsap-config';

const FEATURED_IDS = ['p6', 'p4', 'p7', 'p5', 'p3'];
const CARD_WIDTH = 340;
const GAP = 24;

export function FeaturedProductsCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const featuredProducts = products
    .filter(p => FEATURED_IDS.includes(p.id))
    .sort((a, b) => FEATURED_IDS.indexOf(a.id) - FEATURED_IDS.indexOf(b.id));

  const totalItems = featuredProducts.length;

  // Responsive visible count
  const [visibleCount, setVisibleCount] = useState(3);
  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setVisibleCount(1);
      else if (window.innerWidth < 1024) setVisibleCount(2);
      else setVisibleCount(3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const maxIndex = Math.max(0, totalItems - visibleCount);

  const next = useCallback(() => {
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  }, [maxIndex]);

  const prev = useCallback(() => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  }, []);

  // GSAP entrance animations
  useGSAP(() => {
    const pill = sectionRef.current?.querySelector('.carousel-pill');
    const heading = sectionRef.current?.querySelector('.carousel-heading');
    const link = sectionRef.current?.querySelector('.carousel-link');
    const cards = sectionRef.current?.querySelectorAll('.product-card');
    const arrows = sectionRef.current?.querySelectorAll('.carousel-arrow');

    // Set initial states
    if (pill) gsap.set(pill, { scale: 0, opacity: 0 });
    if (heading) gsap.set(heading, { clipPath: 'inset(0 100% 0 0)' });
    if (link) gsap.set(link, { x: 30, opacity: 0 });
    if (cards) gsap.set(cards, { y: 80, opacity: 0, rotateX: 8 });
    if (arrows) gsap.set(arrows, { scale: 0, opacity: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top 75%',
        toggleActions: 'play none none reverse'
      }
    });

    // Pill pop-in
    if (pill) {
      tl.to(pill, {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        ease: 'back.out(2)'
      }, 0);
    }

    // Heading clipPath reveal
    if (heading) {
      tl.to(heading, {
        clipPath: 'inset(0 0% 0 0)',
        duration: 0.8,
        ease: 'power4.out'
      }, 0.1);
    }

    // Link slide in
    if (link) {
      tl.to(link, {
        x: 0,
        opacity: 1,
        duration: 0.6,
        ease: 'power3.out'
      }, 0.3);
    }

    // Card stagger entrance
    if (cards) {
      tl.to(cards, {
        y: 0,
        opacity: 1,
        rotateX: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out'
      }, 0.3);
    }

    // Arrow buttons
    if (arrows) {
      tl.to(arrows, {
        scale: 1,
        opacity: 1,
        duration: 0.4,
        stagger: 0.1,
        ease: 'back.out(2)'
      }, 0.6);
    }

  }, { scope: sectionRef });

  // Smooth carousel slide via GSAP
  useGSAP(() => {
    if (trackRef.current) {
      gsap.to(trackRef.current, {
        x: -(currentIndex * (CARD_WIDTH + GAP)),
        duration: 0.6,
        ease: 'power3.out'
      });
    }
  }, { dependencies: [currentIndex], scope: sectionRef });

  return (
    <section ref={sectionRef} className="bg-cream border-t-4 border-b-4 border-dark py-20 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-16">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-14 gap-6">
          <div className="flex flex-col gap-4">
            <span className="carousel-pill inline-flex border border-dark/20 rounded-full px-5 py-2 text-[13px] font-body text-dark/80 bg-white/60 backdrop-blur-sm w-fit will-change-transform">
              🍰 Our Bestsellers
            </span>
            <h2 className="carousel-heading font-display text-4xl md:text-[52px] text-dark font-bold uppercase tracking-tight leading-[1.05] will-change-transform">
              FRESHLY MADE FOR YOU
            </h2>
          </div>
          <Link to="/menu"
            className="carousel-link group font-body text-sm font-medium text-rust will-change-transform relative pb-1"
          >
            View All Products →
            <span className="absolute bottom-0 left-0 h-px w-0 bg-rust group-hover:w-full transition-all duration-300" />
          </Link>
        </div>

        {/* Carousel */}
        <div className="relative">
          <div className="overflow-hidden" ref={containerRef}>
            <div
              ref={trackRef}
              className="flex gap-6"
              style={{ perspective: '1200px' }}
            >
              {featuredProducts.map((product) => (
                <div
                  key={product.id}
                  className="product-card w-[340px] shrink-0 group/card will-change-transform"
                >
                  {/* Image */}
                  <div className="aspect-4/3 relative overflow-hidden rounded-2xl shadow-sm border border-dark/5 bg-parchment">
                    <img loading="lazy"
                      src={product.image}
                      alt={product.name} style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
                      unoptimized
                      className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-110"
                    />
                    {/* Hover overlay gradient */}
                    <div className="absolute inset-0 bg-linear-to-t from-dark/30 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500" />
                    {/* Category */}
                    <span className="absolute top-3 left-3 bg-dark/80 backdrop-blur-sm text-white text-[10px] font-bold rounded-full px-3 py-1 uppercase tracking-widest z-10">
                      {product.category}
                    </span>
                    {/* New badge */}
                    {product.isNew && (
                      <span className="absolute top-3 right-3 bg-rust text-white text-[10px] font-bold rounded-full px-3 py-1 uppercase tracking-widest z-10 shadow-sm">
                        NEW
                      </span>
                    )}
                  </div>

                  {/* Details */}
                  <div className="pt-5 flex flex-col">
                    <h3 className="font-display text-xl text-dark font-semibold group-hover/card:text-rust transition-colors duration-300 tracking-wide">
                      {product.name}
                    </h3>
                    <p className="font-body text-[13px] text-muted mt-1.5 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>

                    <div className="flex justify-between items-center mt-5 pt-5 border-t border-dark/5">
                      <span className="font-display text-2xl text-dark font-bold">
                        ${product.price.toFixed(2)}
                      </span>
                      <button
                        className="bg-rust text-white font-body text-[13px] font-semibold rounded-full px-6 py-2.5 hover:bg-brown active:scale-95 transition-all duration-200 shadow-sm hover:shadow-md"
                        data-cursor="hover"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-4 mt-12 md:absolute md:-top-[70px] md:right-0">
            {/* Progress dots */}
            <div className="hidden md:flex items-center gap-2 mr-4">
              {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentIndex
                      ? 'w-8 bg-rust'
                      : 'w-1.5 bg-dark/20 hover:bg-dark/40'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={prev}
              disabled={currentIndex === 0}
              className={`carousel-arrow w-12 h-12 flex items-center justify-center rounded-full bg-white border border-dark/10 shadow-sm transition-all duration-200 hover:bg-dark hover:text-white hover:border-dark will-change-transform ${
                currentIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'opacity-100 cursor-pointer'
              }`}
              aria-label="Previous product"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={next}
              disabled={currentIndex >= maxIndex}
              className={`carousel-arrow w-12 h-12 flex items-center justify-center rounded-full bg-white border border-dark/10 shadow-sm transition-all duration-200 hover:bg-dark hover:text-white hover:border-dark will-change-transform ${
                currentIndex >= maxIndex ? 'opacity-30 cursor-not-allowed' : 'opacity-100 cursor-pointer'
              }`}
              aria-label="Next product"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
