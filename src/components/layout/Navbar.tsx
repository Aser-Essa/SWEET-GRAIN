
import React, { useState } from 'react';
import { Link } from 'react-router';
import { useLocation } from 'react-router';
import { Menu, X, Edit2, ChevronDown } from 'lucide-react';
import { gsap } from '@/lib/gsap-config';

// Reusable wrapper for Magnetic Navigation Links
const MagneticWrapper = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(e.currentTarget, { x: x * 0.3, y: y * 0.2, duration: 0.3, ease: 'power2.out' });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
  };

  return (
    <div 
      className={`will-change-transform ${className}`} 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave}
      data-cursor="hover"
    >
      {children}
    </div>
  );
};

export function Navbar() {
  const pathname = useLocation().pathname;
  const [isOpen, setIsOpen] = useState(false);
  const [cookiesOpen, setCookiesOpen] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  const renderNavItem = (name: string, path: string) => (
    <MagneticWrapper className="gsap-nav-item flex items-center justify-center p-2">
      <Link to={path} 
        onClick={() => setIsOpen(false)}
        className={`font-body text-[14px] transition-colors relative group ${isActive(path) ? 'text-rust' : 'text-brown hover:text-rust'}`}
      >
        {name}
        <span className={`absolute -bottom-1 left-0 w-full h-[2px] bg-rust transform origin-left transition-transform duration-300 ${isActive(path) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
      </Link>
    </MagneticWrapper>
  );

  return (
    <>
      <header className="gsap-navbar sticky top-0 z-50 bg-white border-b border-parchment h-[72px] w-full will-change-transform">
        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 h-full flex items-center justify-between">
          
          {/* Logo */}
          <MagneticWrapper className="gsap-nav-item z-50 relative p-2">
            <Link to="/" className="font-display font-bold text-dark text-xl md:text-2xl flex items-center tracking-tight">
              SWEET <span className="mx-1 text-xl md:text-2xl">🧁</span> GRAIN.
            </Link>
          </MagneticWrapper>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-4 lg:space-x-8">
            {renderNavItem("Recipe", "/menu")}
            {renderNavItem("Bakery", "/bakery")}
            
            {/* Cookies Dropdown */}
            <div className="relative" onMouseEnter={() => setCookiesOpen(true)} onMouseLeave={() => setCookiesOpen(false)}>
              <MagneticWrapper className="gsap-nav-item flex items-center justify-center p-2">
                <button suppressHydrationWarning className={`flex items-center font-body text-[14px] transition-colors relative group ${isActive('/cookies') ? 'text-rust' : 'text-brown hover:text-rust'}`}>
                  <Link to="/cookies" onClick={(e) => { e.stopPropagation(); }}>Cookies</Link>
                  <ChevronDown size={14} className={`ml-1 transition-transform duration-300 ${cookiesOpen ? 'rotate-180' : ''}`} />
                  <span className={`absolute -bottom-1 left-0 w-full h-[2px] bg-rust transform origin-left transition-transform duration-300 ${isActive('/cookies') ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                </button>
              </MagneticWrapper>
              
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
            <MagneticWrapper className="gsap-nav-item">
              <Link to="/order" 
                className="flex items-center bg-dark text-white rounded-full px-6 py-2.5 font-body text-[14px] font-medium transition-colors hover:bg-rust"
              >
                <Edit2 size={16} className="mr-2" />
                Order Now
              </Link>
            </MagneticWrapper>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="gsap-nav-item md:hidden text-dark z-50 relative p-2"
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
          <Link to="/" className={isActive('/') ? 'text-rust' : ''} onClick={() => setIsOpen(false)}>Home</Link>
          <Link to="/menu" className={isActive('/menu') ? 'text-rust' : ''} onClick={() => setIsOpen(false)}>Menu & Recipe</Link>
          <Link to="/bakery" className={isActive('/bakery') ? 'text-rust' : ''} onClick={() => setIsOpen(false)}>Our Bakery</Link>
          <Link to="/cookies" className={isActive('/cookies') ? 'text-rust' : ''} onClick={() => setIsOpen(false)}>Cookies</Link>
          <Link to="/cake" className={isActive('/cake') ? 'text-rust' : ''} onClick={() => setIsOpen(false)}>Cakes</Link>
          <Link to="/gallery" className={isActive('/gallery') ? 'text-rust' : ''} onClick={() => setIsOpen(false)}>Gallery</Link>
        </div>
        
        <div className="mt-auto mb-10 w-full">
          <Link to="/order" 
            onClick={() => setIsOpen(false)}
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
