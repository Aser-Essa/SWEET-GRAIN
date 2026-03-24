import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BakeBoardItem } from '@/components/ui/BakeBoardItem';
import { products } from '@/lib/data/products';

export function FeatureSplitSection() {
  const bakeBoardProducts = products.slice(0, 2);

  return (
    <section className="w-full border-b-[6px] border-dark bg-parchment">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 items-start relative">
          
          {/* Column 1 - Bakeboard */}
          <div className="col-span-1 flex flex-col h-full right-border-md md:pr-8 md:border-r border-dark/10">
            <div className="flex justify-between items-end mb-10 w-full">
              <h2 className="font-display text-dark text-xl uppercase tracking-wider">Bakeboard</h2>
              <Link href="/menu" className="font-body text-rust text-sm hover:text-brown transition-colors">
                Treats All →
              </Link>
            </div>
            
            <div className="flex flex-col gap-2 w-full">
              {bakeBoardProducts.map((p) => (
                <BakeBoardItem 
                  key={p.id}
                  name={p.name}
                  description={p.description}
                  price={p.price}
                  image={p.image}
                />
              ))}
            </div>
          </div>
          
          {/* Column 2 - Croissant Feature */}
          <div className="col-span-1 flex flex-col items-center text-center h-full md:px-6 relative">
            <div className="inline-flex border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-muted mb-6 bg-cream/50">
              Croissant
            </div>
            
            <h2 className="font-display text-3xl md:text-[32px] text-dark leading-tight mb-8 px-4">
              SOFT ON THE INSIDE, WOW ON THE OUTSIDE
            </h2>
            
            <div className="relative w-full aspect-square max-w-[280px] mx-auto mt-auto">
              {/* Image in a basket-like organic shape */}
              <div className="absolute inset-0 rounded-full overflow-hidden shadow-xl border-8 border-cream">
                <Image 
                  src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600"
                  alt="Croissant basket"
                  fill
                  className="object-cover"
                />
              </div>
              
              <div className="absolute -bottom-4 right-0 bg-cream border border-rust/20 text-rust font-body text-xs px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2">
                <span>🔥</span> Now Baking
              </div>
            </div>
          </div>
          
          {/* Column 3 - Quick Sell */}
          <div className="col-span-1 flex flex-col h-full md:pl-8 md:border-l border-dark/10 justify-center">
            <div className="bg-white rounded-[32px] p-8 shadow-md border border-dark/5 flex flex-col items-center text-center group transition-transform hover:-translate-y-2">
              <div className="relative w-32 h-32 rounded-full overflow-hidden mb-6 shadow-inner border-4 border-cream">
                <Image 
                  src="https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=400"
                  alt="Chocolate chip cookies"
                  fill
                  className="object-cover transition-transform group-hover:scale-110 duration-500"
                />
              </div>
              
              <h3 className="font-display text-xl text-dark leading-tight tracking-wide uppercase mb-6">
                SOFT, SWEET, AND GONE IN SECONDS
              </h3>
              
              <Link href="/cookies" className="font-body text-rust font-medium border-b border-rust pb-0.5 hover:text-brown hover:border-brown transition-colors">
                Grab Yours ↗
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
