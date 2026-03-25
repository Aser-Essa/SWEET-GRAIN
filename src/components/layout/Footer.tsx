import React from 'react';
import { Link } from 'react-router';
import { NewsletterForm } from '@/components/ui/NewsletterForm';

const SocialIcon = ({ name }: { name: string }) => {
  const getPath = () => {
    switch(name) {
      case 'instagram': return <><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></>;
      case 'facebook': return <><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></>;
      case 'linkedin': return <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></>;
      case 'twitter': return <><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5 0.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></>;
      default: return null;
    }
  };

  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {getPath()}
    </svg>
  );
};

export function Footer() {
  return (
    <footer className="bg-dark text-white font-body pt-16 md:pt-24 pb-8 border-t-4 border-dark overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-16">
          
          {/* Column 1: Image */}
          <div className="lg:col-span-3 hidden lg:block relative h-full min-h-[220px]">
            <img loading="lazy" 
              src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=800"
              alt="Fresh bread basket" style={{ position: 'absolute', height: '100%', width: '100%', inset: '0px' }}
              sizes="240px"
              className="object-cover rounded-xl"
            />
          </div>

          {/* Column 2: Shop */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-lg mb-6 text-white font-bold tracking-wide">Shop</h4>
            <ul className="space-y-4 text-muted text-[14px]">
              <li><Link to="/menu" className="hover:text-rust transition-colors">Bread Collection</Link></li>
              <li><Link to="/menu" className="hover:text-rust transition-colors">Pastries</Link></li>
              <li><Link to="/cake" className="hover:text-rust transition-colors">Cakes</Link></li>
              <li><Link to="/menu" className="hover:text-rust transition-colors">Seasonal Specials</Link></li>
              <li><Link to="/order" className="hover:text-rust transition-colors">Custom Orders</Link></li>
            </ul>
          </div>

          {/* Column 3: Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-lg mb-6 text-white font-bold tracking-wide">Quick Links</h4>
            <ul className="space-y-4 text-muted text-[14px]">
              <li><Link to="/" className="hover:text-rust transition-colors">Home</Link></li>
              <li><Link to="/menu" className="hover:text-rust transition-colors">Menu</Link></li>
              <li><Link to="/bakery" className="hover:text-rust transition-colors">About Us</Link></li>
              <li><Link to="#" className="hover:text-rust transition-colors">Contact</Link></li>
              <li><Link to="/order" className="hover:text-rust transition-colors">Order Now</Link></li>
            </ul>
          </div>

          {/* Column 4: Support */}
          <div className="lg:col-span-2">
            <h4 className="font-display text-lg mb-6 text-white font-bold tracking-wide">Support</h4>
            <ul className="space-y-4 text-muted text-[14px]">
              <li><Link to="#" className="hover:text-rust transition-colors">FAQs</Link></li>
              <li><Link to="#" className="hover:text-rust transition-colors">Order help</Link></li>
              <li><Link to="#" className="hover:text-rust transition-colors">Shipping</Link></li>
              <li><Link to="#" className="hover:text-rust transition-colors">Gift Boxes</Link></li>
              <li><Link to="#" className="hover:text-rust transition-colors">Terms & Privacy</Link></li>
            </ul>
          </div>

          {/* Column 5: Branding & Newsletter */}
          <div className="lg:col-span-3 flex flex-col">
            <Link to="/" className="font-display text-3xl mb-4 text-white flex items-center">
              SWEET <span className="mx-2 text-3xl">🧁</span> GRAIN.
            </Link>
            <p className="text-muted text-[14px] leading-relaxed mb-6 max-w-sm">
              Thoughtfully handmade bakes for beautiful days.
            </p>
            <NewsletterForm />
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-brown/60 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-white/60 text-[13px]">
            © All right reserved @Rylic-Studio-2026. Made with <span className="text-rust">❤</span>.
          </p>
          
          <div className="flex items-center space-x-5 text-white/60">
            <Link to="#" className="hover:text-white transition-colors" aria-label="Instagram"><SocialIcon name="instagram" /></Link>
            <Link to="#" className="hover:text-white transition-colors" aria-label="Facebook"><SocialIcon name="facebook" /></Link>
            <Link to="#" className="hover:text-white transition-colors" aria-label="LinkedIn"><SocialIcon name="linkedin" /></Link>
            <Link to="#" className="hover:text-white transition-colors" aria-label="Twitter"><SocialIcon name="twitter" /></Link>
          </div>

          <div className="flex items-center space-x-6 text-[12px] text-muted">
            <Link to="#" className="hover:text-white transition-colors">Terms of Use</Link>
            <Link to="#" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="#" className="hover:text-white transition-colors">Credit Card Terms</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
