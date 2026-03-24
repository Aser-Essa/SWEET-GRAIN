import React from 'react';
import Link from 'next/link';
import { InstagramGrid } from '@/components/ui/InstagramGrid';
import { instagramPosts } from '@/lib/data/instagramPosts';

export function InstagramSection() {
  return (
    <section className="bg-cream w-full px-6 md:px-10 lg:px-16 py-16 md:py-24 border-b-2 border-dark/10">
      <div className="max-w-7xl mx-auto flex flex-col items-center">
        
        <div className="text-center mb-12">
          <div className="inline-flex items-center border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-dark mb-6 bg-white/50">
            @sweetgrainbakery
          </div>
          <h2 className="font-display text-[40px] md:text-[56px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-4">
            FIND US ON<br />INSTAGRAM
          </h2>
          <p className="font-body text-muted text-[15px] max-w-sm mx-auto">
            Share your sweet moments with us using the hashtag #SweetGrainMoments
          </p>
        </div>

        <InstagramGrid posts={instagramPosts} />

        <div className="mt-12">
          <Link 
            href="#" 
            className="flex items-center text-dark font-body text-sm font-medium border-b border-dark/30 pb-1 hover:border-dark transition-colors"
          >
            Follow our journey ↗
          </Link>
        </div>

      </div>
    </section>
  );
}
