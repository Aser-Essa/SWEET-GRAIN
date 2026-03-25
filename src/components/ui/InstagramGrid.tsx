
import React, { useRef } from 'react';
import { InstagramPost } from '@/lib/types';
import { gsap, useGSAP } from '@/lib/gsap-config';

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

export function InstagramGrid({ posts }: { posts: InstagramPost[] }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const items = gridRef.current?.querySelectorAll('.insta-item') || [];
    
    gsap.fromTo(items, 
      { clipPath: 'inset(0 0 100% 0)' },
      {
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.8,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: gridRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        }
      }
    );
  }, { scope: gridRef });

  return (
    <div ref={gridRef} className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full">
      {posts.map((post) => (
        <div key={post.id} className="insta-item flex flex-col group will-change-transform" data-cursor="hover">
          <div className="relative h-[240px] w-full rounded-[32px] overflow-hidden mb-3 bg-parchment will-change-transform">
            <img loading="lazy" 
              src={post.image} 
              alt={`Instagram post by ${post.username}`} style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }} 
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-dark/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <span className="text-white font-display text-lg uppercase tracking-widest scale-75 group-hover:scale-100 transition-transform duration-500 ease-out">
                View
              </span>
            </div>
          </div>
          <div className="flex items-center justify-center text-muted font-body text-[13px] group-hover:text-dark transition-colors">
            <InstagramIcon className="w-[14px] h-[14px] mr-1.5" />
            <span className="truncate">@{post.username}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
