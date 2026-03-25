import React from 'react';

interface SectionLabelProps {
  text: string;
  icon?: React.ReactNode;
  className?: string;
}

export function SectionLabel({ text, icon, className = '' }: SectionLabelProps) {
  return (
    <div className={`inline-flex items-center border border-dark/20 rounded-full px-4 py-1.5 text-[13px] font-body text-muted w-fit ${className}`}>
      {icon && <span className="mr-2">{icon}</span>}
      {text}
    </div>
  );
}
