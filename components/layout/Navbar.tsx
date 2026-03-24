'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Edit2, ChevronDown } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [cookiesOpen, setCookiesOpen] = useState(false);



  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  const renderNavItem = (name: string, path: string) => (
    <Link 
      href={path} 
      onClick={() => setIsOpen(false)}
      className={`font-body text-[14px] transition-colors relative group ${isActive(path) ? 'text-rust' : 'text-brown hover:text-rust'}`}
    >
      {name}
      <span className={`absolute -bottom-1 left-0 w-full h-[2px] bg-rust transform origin-left transition-transform duration-300 ${isActive(path) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
    </Link>
  );

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-parchment h-[72px] w-full">
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 h-full flex items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="font-display font-bold text-dark text-xl md:text-2xl flex items-center tracking-tight z-50 relative">
            SWEET <span className="mx-1 text-xl md:text-2xl">🧁</span> GRAIN.
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            {renderNavItem("Recipe", "/menu")}
            {renderNavItem("Bakery", "/bakery")}
            
            {/* Cookies Dropdown */}
            <div className="relative" onMouseEnter={() => setCookiesOpen(true)} onMouseLeave={() => setCookiesOpen(false)}>
              <button className={`flex items-center font-body text-[14px] transition-colors ${isActive('/cookies') ? 'text-rust' : 'text-brown hover:text-rust'}`}>
                <Link href="/cookies" onClick={(e) => { e.stopPropagation(); }}>Cookies</Link>
                <ChevronDown size={14} className={`ml-1 transition-transform duration-300 ${cookiesOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <div 
                className={`absolute top-full left-1/2 -translate-x-1/2 pt-4 transition-all duration-300 origin-top
                  ${cookiesOpen ? 'opacity-100 scale-y-100 translate-y-0 visible' : 'opacity-0 scale-y-95 -translate-y-2 invisible'}
                `}
              >
                <div className="bg-white rounded-xl shadow-xl border border-parchment w-48 overflow-hidden flex flex-col py-2">
                  {['Chocolate Chip', 'Oatmeal Raisin', 'Sugar Cookies', 'Double Fudge'].map((cookie) => (
                    <Link 
                      key={cookie} 
                      href="/cookies" 
                      className="px-4 py-2 text-sm font-body text-brown hover:bg-cream hover:text-rust transition-colors"
                    >
                      {cookie}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {renderNavItem("Cake", "/cake")}
            {renderNavItem("Gallery", "/gallery")}
          </nav>

          {/* CTA Desktop */}
          <div className="hidden md:flex items-center">
            <Link 
              href="/order" 
              className="flex items-center bg-dark text-white rounded-full px-6 py-2.5 font-body text-[14px] font-medium transition-colors hover:bg-rust"
            >
              <Edit2 size={16} className="mr-2" />
              Order Now
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden text-dark z-50 relative p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 bg-white z-40 transition-transform duration-500 ease-in-out md:hidden flex flex-col pt-[100px] px-6
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="flex flex-col space-y-6 text-2xl font-display text-dark">
          <Link href="/" className={isActive('/') ? 'text-rust' : ''}>Home</Link>
          <Link href="/menu" className={isActive('/menu') ? 'text-rust' : ''}>Menu & Recipe</Link>
          <Link href="/bakery" className={isActive('/bakery') ? 'text-rust' : ''}>Our Bakery</Link>
          <Link href="/cookies" className={isActive('/cookies') ? 'text-rust' : ''}>Cookies</Link>
          <Link href="/cake" className={isActive('/cake') ? 'text-rust' : ''}>Cakes</Link>
          <Link href="/gallery" className={isActive('/gallery') ? 'text-rust' : ''}>Gallery</Link>
        </div>
        
        <div className="mt-auto mb-10 w-full">
          <Link 
            href="/order" 
            className="w-full flex items-center justify-center bg-rust text-white rounded-full px-6 py-4 font-body text-lg font-medium"
          >
            <Edit2 size={20} className="mr-2" />
            Order Now
          </Link>
        </div>
      </div>
    </>
  );
}
