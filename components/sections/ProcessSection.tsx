import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

export function ProcessSection() {
  return (
    <section className="bg-cream w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-16 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        
        {/* Column 1 - Chef Spotlight */}
        <div className="col-span-1 flex flex-col pt-8">
          <div className="relative aspect-[4/5] w-[85%] rounded-[32px] overflow-hidden mb-6 bg-parchment ml-auto">
            <Image 
              src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800"
              alt="Arlene McCoy"
              fill
              className="object-cover grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>
          <div className="pl-4 md:pl-[15%]">
            <h3 className="font-display text-[24px] tracking-wide text-dark uppercase mb-2">ARLENE MCCOY</h3>
            <p className="font-body text-dark/80 text-[15px] leading-relaxed mb-4 max-w-[240px]">
              The hands behind every bake crafting flavor with passion
            </p>
            <Link href="/bakery" className="font-body text-dark font-medium border-b border-dark/30 pb-0.5 hover:border-dark transition-colors inline-block text-[14px]">
              Read More ↗
            </Link>
          </div>
        </div>
        
        {/* Column 2 - Video/Highlight Card */}
        <div className="col-span-1 bg-[#E8A820] rounded-[40px] p-8 flex flex-col items-center justify-between text-center relative group overflow-hidden min-h-[480px]">
          <div className="w-16 h-16 bg-dark rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-xl mb-6 z-10 shrink-0">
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
          
          <div className="relative w-full h-[280px] mt-8 z-0">
            <Image 
              src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600"
              alt="Stacked artisan breads"
              fill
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
        <div className="col-span-1 flex flex-col justify-center px-4 lg:px-8 mt-12 lg:mt-0">
          <div className="inline-flex items-center border border-dark/20 bg-white/50 backdrop-blur-sm rounded-full px-4 py-2 text-[13px] font-body text-dark mb-8 w-fit">
            <span className="mr-2 opacity-70">🗓</span> Our Process
          </div>
          
          <h2 className="font-display text-[40px] lg:text-[48px] text-dark uppercase leading-[1.05] tracking-[-0.01em] mb-10 text-balance">
            FRESHLY BAKED<br />
            ALL DAY FOR<br />
            WARM GOODNESS
          </h2>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <Link 
              href="/order" 
              className="bg-rust text-white rounded-full px-8 py-4 font-body text-[16px] transition-colors hover:bg-brown whitespace-nowrap"
            >
              🍰 Order Fresh
            </Link>
            <p className="font-body text-muted text-[14px] leading-relaxed max-w-[200px]">
              Made in small batches to keep every bite fresh and comforting
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
