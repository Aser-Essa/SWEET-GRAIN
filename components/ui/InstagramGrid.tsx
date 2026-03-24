import React from 'react';
import Image from 'next/image';
import { InstagramPost } from '@/lib/types';

const InstagramIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

export function InstagramGrid({ posts }: { posts: InstagramPost[] }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full">
      {posts.map((post) => (
        <div key={post.id} className="flex flex-col group">
          <div className="relative h-[240px] w-full rounded-2xl overflow-hidden mb-3 bg-parchment">
            <Image 
              src={post.image} 
              alt={`Instagram post by ${post.username}`} 
              fill 
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-110" 
            />
            <div className="absolute inset-0 bg-dark/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <InstagramIcon className="text-white w-8 h-8" />
            </div>
          </div>
          <div className="flex items-center text-muted font-body text-[13px] group-hover:text-dark transition-colors">
            <InstagramIcon className="w-[14px] h-[14px] mr-1.5" />
            <span className="truncate">@{post.username}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
