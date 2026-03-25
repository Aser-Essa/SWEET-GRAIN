
import React, { useState } from 'react';
import { Send } from 'lucide-react';

export function NewsletterForm() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      alert('Subscribed successfully!');
      setEmail('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-row w-full max-w-sm gap-2 mt-4">
      <input
        type="email"
        placeholder="Enter email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="bg-brown/50 text-white placeholder:text-white/40 border border-muted rounded-lg flex-1 px-4 py-3 font-body focus:outline-none focus:ring-1 focus:ring-rust"
        required
        suppressHydrationWarning
      />
      <button 
        type="submit"
        className="bg-rust rounded-lg px-4 py-3 text-white flex items-center justify-center shrink-0 transition-transform hover:scale-105 active:scale-95"
        aria-label="Subscribe"
        suppressHydrationWarning
      >
        <Send size={18} />
      </button>
    </form>
  );
}
