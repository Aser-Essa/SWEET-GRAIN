import React from 'react';
import { SectionLabel } from '@/components/ui/SectionLabel';

export default function OrderPage() {
  return (
    <div className="w-full bg-cream min-h-screen pt-12 pb-24">
      <div className="max-w-3xl mx-auto px-6 md:px-10">
        
        <div className="text-center mb-12">
          <SectionLabel text="Pre-Order" icon="📝" className="mb-6 mx-auto" />
          <h1 className="font-display text-[48px] md:text-[64px] text-dark uppercase leading-[0.9] tracking-[-0.02em] mb-4">
            FRESH DELIVERY
          </h1>
          <p className="font-body text-muted text-lg">
            Request a custom order, catering, or reserve your daily bread.
          </p>
        </div>

        <div className="bg-white p-8 md:p-12 rounded-[40px] shadow-sm border border-parchment">
          <form className="space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="font-body text-[13px] font-bold text-dark uppercase tracking-widest">First Name</label>
                <input type="text" className="w-full bg-cream border border-dark/10 rounded-xl px-4 py-3 outline-none focus:border-rust transition-colors font-body text-dark" placeholder="Jane" />
              </div>
              <div className="space-y-2">
                <label className="font-body text-[13px] font-bold text-dark uppercase tracking-widest">Last Name</label>
                <input type="text" className="w-full bg-cream border border-dark/10 rounded-xl px-4 py-3 outline-none focus:border-rust transition-colors font-body text-dark" placeholder="Doe" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="font-body text-[13px] font-bold text-dark uppercase tracking-widest">Email Address</label>
              <input type="email" className="w-full bg-cream border border-dark/10 rounded-xl px-4 py-3 outline-none focus:border-rust transition-colors font-body text-dark" placeholder="jane@example.com" />
            </div>

            <div className="space-y-2">
              <label className="font-body text-[13px] font-bold text-dark uppercase tracking-widest">Order Type</label>
              <select className="w-full bg-cream border border-dark/10 rounded-xl px-4 py-3 outline-none focus:border-rust transition-colors font-body text-dark appearance-none">
                <option value="pickup">In-Store Pickup</option>
                <option value="delivery">Local Delivery</option>
                <option value="catering">Event Catering</option>
                <option value="custom">Custom Cake</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="font-body text-[13px] font-bold text-dark uppercase tracking-widest">Order Details</label>
              <textarea 
                rows={5}
                className="w-full bg-cream border border-dark/10 rounded-xl px-4 py-3 outline-none focus:border-rust transition-colors font-body text-dark resize-none" 
                placeholder="Tell us what you'd like to order, preferred dates, and any dietary restrictions..." 
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-dark text-white rounded-full py-4 font-body text-[16px] font-bold transition-all hover:bg-rust hover:shadow-lg hover:-translate-y-1 active:scale-95 flex items-center justify-center"
            >
              Submit Order Request
            </button>
            <p className="font-body text-xs text-muted text-center mt-4">
              * This is a request form. We will contact you within 24 hours to confirm your order and process payment.
            </p>

          </form>
        </div>
      </div>
    </div>
  );
}
