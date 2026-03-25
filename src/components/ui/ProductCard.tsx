import React from 'react';
import { Product } from '@/lib/types';
import { Button } from './Button';

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="flex flex-col group h-full">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl mb-4 bg-parchment shrink-0">
        <img loading="lazy" 
          src={product.image} 
          alt={product.name} style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {(product.badge || product.isNew) && (
          <div className="absolute top-3 left-3 bg-dark/80 text-white rounded-full px-3 py-1 text-[11px] font-body uppercase tracking-wider backdrop-blur-sm z-10">
            {product.badge || 'New'}
          </div>
        )}
      </div>
      
      <div className="flex flex-col flex-1">
        <h3 className="font-display text-[20px] text-dark leading-tight mb-1">{product.name}</h3>
        <p className="font-body text-[14px] text-muted mb-4 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center justify-between mt-auto">
          <span className="font-display text-[24px] text-dark">${product.price.toFixed(2)}</span>
          <Button size="sm" className="text-[14px] px-5 py-2">Add to Cart</Button>
        </div>
      </div>
    </div>
  );
}
