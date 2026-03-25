import React from 'react';
import { products } from '@/lib/data/products';
import { ProductCard } from '@/components/ui/ProductCard';
import { SectionLabel } from '@/components/ui/SectionLabel';

export default function CookiesPage() {
  const cookies = products.filter(p => p.category === 'cookies');

  return (
    <div className="w-full bg-cream min-h-screen">
      {/* Hero Banner */}
      <div className="relative w-full h-[400px] md:h-[500px] border-b-[6px] border-dark overflow-hidden flex items-center justify-center">
        <img loading="lazy" 
          src="https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=1600"
          alt="Cookies background" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-dark/40" />
        
        <div className="relative z-10 text-center px-6">
          <SectionLabel text="Freshly Baked" icon="🍪" className="mb-6 mx-auto bg-white/10 text-white border-white/20 backdrop-blur-md" />
          <h1 className="font-display text-[56px] md:text-[80px] text-white uppercase leading-[0.9] tracking-[-0.02em] shadow-sm">
            COOKIE<br />COLLECTION
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-24">
        <div className="mb-12 flex justify-between items-end border-b border-dark/10 pb-6">
          <p className="font-body text-muted text-lg max-w-xl">
            Crisp on the edges, chewy in the center. Our cookies are made with brown butter, premium chocolate, and a sprinkle of flaky sea salt.
          </p>
          <span className="font-body text-rust font-bold">{cookies.length} Flavors</span>
        </div>

        {cookies.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
            {cookies.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="text-center py-20 border border-dashed border-dark/20 rounded-3xl">
            <p className="font-display text-2xl text-dark mb-2">Cookies are currently baking...</p>
            <p className="font-body text-muted">Check back soon for our fresh batch!</p>
          </div>
        )}
      </div>
    </div>
  );
}
