import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export function FeaturedProductCTA() {
  return (
    <section className="bg-rust w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-16 md:py-24 text-white overflow-hidden relative">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
        
        {/* Left Content */}
        <div className="z-10 flex flex-col items-start">
          <div className="inline-flex items-center border border-white/20 rounded-full px-4 py-1.5 text-[12px] font-body text-white mb-8 bg-white/10 backdrop-blur-sm">
            <span className="mr-2">✨</span> Signature Pastry
          </div>

          <h2 className="font-display text-[48px] md:text-[64px] lg:text-[72px] uppercase leading-[0.95] tracking-[-0.02em] mb-8">
            WARM AND<br />
            FRESH ALL<br />
            DAY LONG
          </h2>

          <p className="font-body text-white/80 text-[16px] md:text-[18px] leading-relaxed mb-10 max-w-[420px]">
            Flaky, buttery, and utterly irresistible. Our classic croissants are baked fresh every two hours from open to close. 
          </p>

          <Link 
            href="/menu" 
            className="bg-white text-rust rounded-full px-8 py-4 font-body text-[16px] font-bold transition-transform hover:scale-105"
          >
            View Full Menu
          </Link>
        </div>

        {/* Right Image Container */}
        <div className="z-10 relative flex justify-center md:justify-end">
          <div className="relative w-full aspect-square max-w-[500px]">
             {/* Offset Decorative Circle */}
             <div className="absolute top-8 -right-8 w-full h-full rounded-full border border-white/20 z-0"></div>
             
             {/* Main Image */}
             <div className="relative w-full h-full rounded-full overflow-hidden border-[12px] border-rust z-10 shadow-2xl">
                <Image 
                  src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800"
                  alt="Freshly baked croissants"
                  fill
                  className="object-cover"
                />
             </div>
          </div>
        </div>

      </div>

      {/* Background Decor */}
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl rounded-full z-0 pointer-events-none"></div>
    </section>
  );
}
