import React from 'react';
import { Chef } from '@/lib/types';
import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';

export function ChefCard({ chef, showLink = false }: { chef: Chef, showLink?: boolean }) {
  return (
    <div className="flex flex-col group h-full">
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden mb-5 bg-parchment">
        <img loading="lazy" 
          src={chef.image} 
          alt={chef.name} style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} 
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover grayscale hover:grayscale-0 transition-all duration-500" 
        />
      </div>
      <h3 className="font-display text-[20px] text-dark uppercase mb-1 tracking-wide">{chef.name}</h3>
      <p className="font-body text-rust mb-3">{chef.role}</p>
      <p className="font-body text-muted text-[15px] leading-relaxed mb-4 flex-1">{chef.bio}</p>
      
      {showLink && (
        <Link to={`/bakery#${chef.id}`} className="inline-flex items-center font-body text-rust hover:text-brown transition-colors text-[14px] font-medium tracking-wide w-fit border-b border-transparent hover:border-brown pb-0.5">
          Read More <ArrowUpRight size={14} className="ml-1" />
        </Link>
      )}
    </div>
  );
}
