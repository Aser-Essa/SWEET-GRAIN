import React from 'react';
import { ChefCard } from '@/components/ui/ChefCard';
import { chefs } from '@/lib/data/chefs';
import { SectionLabel } from '@/components/ui/SectionLabel';

export default function BakeryPage() {
  return (
    <div className="w-full bg-parchment min-h-screen pt-12">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 pb-24 border-b border-dark/10">
        <SectionLabel text="Our Story" icon="🌾" className="mb-6 bg-white/50" />
        <h1 className="font-display text-[56px] md:text-[80px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-12">
          THE ARTISAN<br />BAKERY
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-24">
          <div className="relative aspect-[4/3] w-full rounded-[40px] overflow-hidden shadow-2xl">
            <img loading="lazy" 
              src="https://images.unsplash.com/photo-1576828562723-5e933e421379?w=800"
              alt="Bakery interior" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
              className="object-cover"
            />
          </div>
          
          <div className="flex flex-col">
            <h2 className="font-display text-3xl text-dark mb-6">Rooted in Tradition</h2>
            <p className="font-body text-muted text-[16px] leading-relaxed mb-6">
              Founded in 2011, Sweet Grain began with a simple mission: to bring authentic, naturally leavened bread to the heart of the city. We believe that great bread is the foundation of a great meal, a great morning, and a great community.
            </p>
            <p className="font-body text-muted text-[16px] leading-relaxed mb-6">
              Our flour is sourced from local, organic stone-mills to ensure that the wheat retains its natural nutrients and deep, nutty flavor. Every loaf is shaped by hand and cold-fermented for at least 24 hours.
            </p>
          </div>
        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-[40px] md:text-[56px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-4">
            MEET THE MASTERS
          </h2>
          <p className="font-body text-muted max-w-xl mx-auto text-lg">
            The dedicated hands and passionate hearts that wake up before dawn to carefully craft your daily bread.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {chefs.map(chef => <ChefCard key={chef.id} chef={chef} />)}
        </div>
      </div>
    </div>
  );
}
