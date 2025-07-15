import React from 'react';
import logoPath from '../../assets/747live-logo.png';

interface LogoProps {
  className?: string;
  height?: number;
  width?: number;
}

export function Logo({ className = "", height = 40, width = 40 }: LogoProps) {
  return (
    <img 
      src={logoPath} 
      alt="747Live Transaction Management Logo" 
      className={`${className} bg-transparent`}
      height={height}
      width={width}
      style={{ 
        background: 'transparent',
        objectFit: 'contain',
        filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.3))'
      }}
    />
  );
}