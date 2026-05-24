import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * The primary Ara logo, combining the abstract mark and the wordmark.
 * This logo is designed to be timeless and versatile. The abstract mark,
 * composed of two arcs, suggests concepts like a journey, a horizon, or guidance,
 * making it suitable for any future brand expansion.
 */
export default function Logo({ size = 'md', className }: LogoProps) {
  const sizes = {
    sm: {
      svg: 'w-7 h-7',
      text: 'text-2xl',
      gap: 'gap-2'
    },
    md: {
      svg: 'w-8 h-8',
      text: 'text-3xl',
      gap: 'gap-3'
    },
    lg: {
      svg: 'w-10 h-10',
      text: 'text-4xl',
      gap: 'gap-4'
    }
  };
  const currentSize = sizes[size] || sizes.md;

  return (
    <div className={`flex items-center ${currentSize.gap} ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={currentSize.svg}
      >
        <path
          d="M20 60 C35 30, 65 30, 80 60"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="text-gray-900"
        />
        <path
          d="M35 75 C45 60, 55 60, 65 75"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="text-green-700"
        />
      </svg>
      <span className={`font-serif font-medium tracking-tighter ${currentSize.text} text-gray-900`}>
        ara
      </span>
    </div>
  );
}
