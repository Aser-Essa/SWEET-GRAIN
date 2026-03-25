import React from 'react';
import { products } from '@/lib/data/products';
import { ProductCard } from '@/components/ui/ProductCard';
import { SectionLabel } from '@/components/ui/SectionLabel';

export default function CakePage() {
  const cakes = products.filter(p => p.category === 'cakes');

  return (
    <div className="w-full bg-[#FAFAFA] min-h-screen">
      {/* Hero Banner */}
      <div className="relative w-full h-[400px] md:h-[500px] border-b-[6px] border-dark overflow-hidden flex items-center justify-center">
        <img loading="lazy" 
          src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1600"
          alt="Cakes background" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-linear-to-b from-dark/60 to-dark/40" />
        
        <div className="relative z-10 text-center px-6">
          <SectionLabel text="Celebration" icon="🎂" className="mb-6 mx-auto bg-white/10 text-white border-white/20 backdrop-blur-md" />
          <h1 className="font-display text-[56px] md:text-[80px] text-white uppercase leading-[0.9] tracking-[-0.02em] shadow-sm">
            SIGNATURE<br />CAKES
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-24">
        <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end border-b border-dark/10 pb-6 gap-6">
          <p className="font-body text-muted text-lg max-w-xl">
            From intimate gatherings to grand celebrations. Our cakes are built layer by layer with airy sponges, rich ganaches, and silky buttercreams.
          </p>
          <a href="/order" className="bg-rust text-white px-6 py-3 rounded-full font-body text-sm font-medium hover:bg-brown transition-colors">
            Order Custom Cake
          </a>
        </div>

        {cakes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
            {cakes.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {[1,2,3].map(i => (
              <div key={i} className="flex flex-col group h-full">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl mb-4 bg-parchment animate-pulse" />
                <div className="h-6 w-3/4 bg-parchment rounded mb-2 animate-pulse" />
                <div className="h-4 w-1/4 bg-parchment rounded animate-pulse" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
