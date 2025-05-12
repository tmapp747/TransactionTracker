import React from 'react';
import logoPath from '../../assets/logo.png';

interface LogoProps {
  className?: string;
  height?: number;
  width?: number;
}

export function Logo({ className = "", height = 40, width = 40 }: LogoProps) {
  return (
    <img 
      src={logoPath} 
      alt="TMPay 747 Logo" 
      className={className}
      height={height}
      width={width}
    />
  );
}