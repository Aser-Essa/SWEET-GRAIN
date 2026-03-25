import React from 'react';
import { Link } from 'react-router';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  href,
  icon,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-body transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-rust text-white rounded-full hover:bg-brown',
    outline: 'border-2 border-dark text-dark rounded-full hover:bg-dark hover:text-white',
    ghost: 'text-rust underline underline-offset-4 hover:text-brown'
  };
  
  const sizes = {
    sm: 'text-sm px-4 py-2',
    md: 'text-[16px] px-6 py-2.5',
    lg: 'text-lg px-8 py-4'
  };

  const classes = `${baseStyles} ${variants[variant]} ${variant !== 'ghost' ? sizes[size] : ''} ${className}`;

  if (href) {
    return (
      <Link to={href} className={classes}>
        {icon && <span className="mr-2">{icon}</span>}
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} suppressHydrationWarning {...props}>
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  );
}
