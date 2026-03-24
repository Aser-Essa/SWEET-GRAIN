import React from 'react';
import { products } from '@/lib/data/products';
import { ProductCard } from '@/components/ui/ProductCard';
import { SectionLabel } from '@/components/ui/SectionLabel';

export default function MenuPage() {
  const breads = products.filter(p => p.category === 'breads');
  const pastries = products.filter(p => p.category === 'pastries');
  const sweetTreats = products.filter(p => p.category === 'cakes' || p.category === 'cookies');

  return (
    <div className="w-full bg-cream min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
        <SectionLabel text="Full Collection" icon="📜" className="mb-6" />
        <h1 className="font-display text-[56px] md:text-[80px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-6">ALL MENUS<br/>&amp; RECIPES</h1>
        <p className="font-body text-muted text-lg max-w-2xl mb-16">
          Discover our full selection of freshly baked artisan breads, delicate pastries, and sweet treats crafted with love and patience every single morning.
        </p>
        
        {/* Artisan Breads */}
        <div className="mb-20">
          <div className="flex items-center justify-between border-b border-dark/10 pb-4 mb-8">
            <h2 className="font-display text-3xl text-dark">Artisan Breads</h2>
            <span className="font-body text-rust text-sm font-medium">{breads.length} items</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
            {breads.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>

        {/* Pastries */}
        <div className="mb-20">
          <div className="flex items-center justify-between border-b border-dark/10 pb-4 mb-8">
            <h2 className="font-display text-3xl text-dark">Viennoiserie &amp; Pastries</h2>
            <span className="font-body text-rust text-sm font-medium">{pastries.length} items</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
            {pastries.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>

        {/* Sweet Treats */}
        <div className="mb-10">
          <div className="flex items-center justify-between border-b border-dark/10 pb-4 mb-8">
            <h2 className="font-display text-3xl text-dark">Cakes &amp; Cookies</h2>
            <span className="font-body text-rust text-sm font-medium">{sweetTreats.length} items</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-12">
            {sweetTreats.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        </div>

      </div>
    </div>
  );
}
