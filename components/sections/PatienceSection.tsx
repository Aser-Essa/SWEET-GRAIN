import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export function PatienceSection() {
  return (
    <section className="bg-white w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-16 md:py-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        
        {/* Left: Image */}
        <div className="relative w-full aspect-[4/5] rounded-[40px] overflow-hidden order-last lg:order-none shadow-2xl">
          <Image 
            src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=800"
            alt="Artisan baker preparing dough"
            fill
            className="object-cover"
          />
          
          <div className="absolute inset-x-8 bottom-8 bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-xl flex items-center justify-between">
            <div>
              <p className="font-body text-[12px] text-rust uppercase tracking-widest font-bold mb-1">Our Story</p>
              <h4 className="font-display text-dark text-xl">Baking since 2011</h4>
            </div>
            <Link 
              href="/bakery"
              className="w-12 h-12 bg-dark rounded-full flex items-center justify-center hover:bg-rust transition-colors text-white"
            >
              <span className="text-lg">↗</span>
            </Link>
          </div>
        </div>

        {/* Right: Content */}
        <div className="flex flex-col items-start pr-0 lg:pr-10">
          <div className="inline-flex items-center border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-dark mb-8 bg-parchment/50">
            <span className="mr-2">🌾</span> The Artisan Way
          </div>

          <h2 className="font-display text-[48px] md:text-[64px] lg:text-[72px] text-dark uppercase leading-[0.95] tracking-[-0.02em] mb-8">
            PATIENCE IN<br />
            EVERY SINGLE<br />
            STEP
          </h2>

          <p className="font-body text-muted text-[16px] leading-relaxed mb-6 max-w-[420px]">
            We believe that great bread takes time. Our sourdough starter has been nurtured for over a decade, and every loaf undergoes a 24-hour cold fermentation process.
          </p>

          <p className="font-body text-muted text-[16px] leading-relaxed mb-10 max-w-[420px]">
            This slow, natural process lets the wild yeast develop complex flavors and a beautiful, airy crumb that commercial yeast simply cannot match. It&apos;s a labor of love, and you can taste it in every bite.
          </p>

          <Link 
            href="/bakery" 
            className="bg-rust text-white rounded-full px-8 py-4 font-body text-[16px] transition-colors hover:bg-brown"
          >
            Read Our Story
          </Link>
        </div>

      </div>
    </section>
  );
}
