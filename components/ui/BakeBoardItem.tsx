import React from 'react';
import Image from 'next/image';

interface BakeBoardItemProps {
  name: string;
  description: string;
  price: number;
  image: string;
}

export function BakeBoardItem({ name, description, price, image }: BakeBoardItemProps) {
  return (
    <div className="flex flex-row items-center border-b border-dark/10 py-4 w-full">
      <div className="relative w-12 h-12 shrink-0 mr-4">
        <Image 
          src={image} 
          alt={name}
          fill
          sizes="48px"
          className="object-cover rounded-xl"
        />
      </div>
      <div className="flex flex-col flex-1">
        <span className="font-body font-bold text-dark">{name}</span>
        <span className="font-body text-sm text-muted">{description}</span>
      </div>
      <div className="font-display text-lg text-dark pl-4 whitespace-nowrap">
        ${price.toFixed(2)}
      </div>
    </div>
  );
}
