import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Play } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="bg-cream w-full border-b-[6px] border-dark px-6 md:px-10 lg:px-16 py-12 md:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column (5/12) */}
          <div className="lg:col-span-5 flex flex-col items-start z-10">
            <div className="border border-dark/20 rounded-full px-4 py-1.5 text-[12px] font-body text-dark mb-8 flex items-center bg-white/50 backdrop-blur-sm">
              <span className="mr-2">🍰</span> The gold standard in American baking
            </div>
            
            <h1 className="font-display text-[56px] md:text-[80px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-10 w-full max-w-[600px]">
              BAKED TO<br />
              DELIGHT SERVED<br />
              WITH <span className="inline-block relative w-[60px] h-[60px] md:w-[80px] md:h-[80px] -mb-2 md:-mb-4 mx-1 align-bottom bg-parchment rounded-full overflow-hidden"><Image src="https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=200" alt="cupcake" fill className="object-cover" /></span> LOVE
            </h1>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 w-full mb-12">
              <Button size="lg" className="text-[16px] px-8 py-4 bg-rust text-white w-full sm:w-auto hover:bg-brown">
                🍰 Grab a Bite
              </Button>
              
              <Link href="/bakery" className="flex items-center font-body text-dark hover:text-rust transition-colors group">
                <div className="w-12 h-12 rounded-full border border-dark/20 flex items-center justify-center mr-3 group-hover:border-rust transition-colors">
                  <Play size={16} className="ml-1" fill="currentColor" />
                </div>
                Our Story
              </Link>
            </div>
            
            <div className="flex items-center gap-4 bg-white/60 p-2 pr-6 rounded-xl border border-white backdrop-blur-md">
              <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0">
                <Image src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=100" alt="Brownie" fill className="object-cover" />
              </div>
              <Link href="/menu" className="font-body text-dark text-sm hover:text-rust transition-colors flex items-center font-medium">
                Chocolate Bliss <span className="ml-1 opacity-50">↗</span>
              </Link>
            </div>
          </div>
          
          {/* Center Column (3/12) */}
          <div className="lg:col-span-4 relative h-[600px] w-full mt-10 lg:mt-0 order-first lg:order-none z-0">
            <div className="absolute inset-x-8 lg:inset-x-0 inset-y-0 bg-[#F5D8C0] rounded-[32px] overflow-hidden shadow-2xl">
              <Image 
                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800"
                alt="Stacked artisan breads"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover object-center scale-[1.05]"
              />
            </div>
          </div>
          
          {/* Right Column (4/12) */}
          <div className="lg:col-span-3 flex flex-col justify-between h-[600px] hidden lg:flex">
            {/* Chef Card */}
            <div className="flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm rounded-[32px] p-8 border border-white/60 text-center">
              <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4 border-4 border-white shadow-sm">
                <Image src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&crop=face&fit=crop" alt="Chef Esther" fill className="object-cover" />
              </div>
              <p className="text-2xl mb-2">👨‍🍳</p>
              <h3 className="font-display italic text-rust text-2xl tracking-wide">Esther Bastan</h3>
              <p className="font-body text-[13px] text-muted mt-2 uppercase tracking-widest">Master Baker</p>
            </div>
            
            {/* Freshly Baked Card */}
            <div className="bg-white rounded-[32px] p-6 shadow-xl border border-parchment relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4 relative z-10">
                <p className="font-body text-[11px] text-rust uppercase tracking-widest font-bold">Daily Batch</p>
                <span className="text-lg">🥐</span>
              </div>
              <h3 className="font-display text-2xl text-dark leading-tight mb-6 relative z-10 w-3/4">
                FRESHLY BAKED EVERY DAY
              </h3>
              <div className="relative w-full h-[180px] rounded-2xl overflow-hidden mt-auto">
                <Image 
                  src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400" 
                  alt="Bread basket" 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-110" 
                />
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
