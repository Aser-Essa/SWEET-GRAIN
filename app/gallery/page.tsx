import React from 'react';
import Image from 'next/image';
import { instagramPosts } from '@/lib/data/instagramPosts';
import { SectionLabel } from '@/components/ui/SectionLabel';

export default function GalleryPage() {
  // We'll duplicate the posts just to show a richer gallery grid
  const galleryPhotos = [...instagramPosts, ...instagramPosts, ...instagramPosts].slice(0, 10);

  return (
    <div className="w-full bg-cream min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 border-b border-dark/10 pb-12 mb-12">
        <SectionLabel text="Portfolio" icon="📸" className="mb-6" />
        <h1 className="font-display text-[56px] md:text-[80px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-6">
          VISUAL<br />GALLERY
        </h1>
        <p className="font-body text-muted text-lg max-w-2xl">
          A glimpse into our daily baking routine, beautiful pastries, and the lovely community that makes it all worthwhile.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
        <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-6 space-y-6">
          {galleryPhotos.map((photo, i) => (
            <div key={`${photo.id}-${i}`} className="relative rounded-2xl overflow-hidden group break-inside-avoid">
              <Image 
                src={photo.image} 
                alt="Gallery photo" 
                width={600}
                height={(photo.likes || 0) > 200 ? 800 : 600} 
                className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-dark/0 group-hover:bg-dark/30 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                <span className="text-white font-body text-sm font-medium border border-white/40 px-4 py-2 rounded-full backdrop-blur-sm">
                  ❤️ {photo.likes || 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
