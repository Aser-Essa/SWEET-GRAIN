import React from 'react';
import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';

interface ReviewCardProps {
  quote: string;
  image?: string;
  avatars?: string[];
  link?: string;
}

export function ReviewCard({ quote, image, avatars = [], link = '#' }: ReviewCardProps) {
  return (
    <div className="relative bg-dark text-white rounded-2xl overflow-hidden aspect-square h-full flex flex-col justify-end p-6 group w-full">
      {image && (
        <img loading="lazy" 
          src={image} 
          alt="Review background" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} 
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover opacity-60 transition-transform duration-700 group-hover:scale-105" 
        />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-dark/90 via-dark/40 to-transparent z-10" />
      
      <div className="relative z-20 flex flex-col h-full justify-between">
        <div className="flex items-center -space-x-2">
          {avatars.map((avatar, i) => (
            <div key={i} className="relative w-8 h-8 rounded-full border-2 border-dark overflow-hidden">
              <img loading="lazy" src={avatar} alt="Avatar" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} sizes="32px" className="object-cover" />
            </div>
          ))}
          {avatars.length > 0 && (
            <div className="relative w-8 h-8 rounded-full border-2 border-dark bg-white text-dark flex items-center justify-center font-body text-[10px] font-bold z-10">
              +20
            </div>
          )}
        </div>
        
        <div>
          <p className="font-body italic text-[14px] text-white/90 mb-4 font-light leading-relaxed">
            &quot;{quote}&quot;
          </p>
          <Link to={link} className="inline-flex items-center font-body text-[13px] text-white/70 hover:text-white transition-colors">
            Read Review <ArrowUpRight size={14} className="ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
