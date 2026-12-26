'use client';

import type { CSSProperties } from 'react';

/**
 * Clean Pinterest / E-Weds style edge-to-edge cover photo.
 * Uses `object-cover` anchored at upper-center (`object-[50%_20%]`) so photos
 * fill every arch, circle, or editorial frame seamlessly with zero letterbox bars
 * while keeping faces and heads framed nicely.
 */
export function CoverPhoto({
  src,
  alt = '',
  className = '',
  imgClassName = '',
  style,
}: {
  src: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#F5F1EC] ${className}`}
      style={style}
    >
      <img
        src={src}
        alt={alt}
        className={`w-full h-full object-cover object-[50%_20%] ${imgClassName}`}
      />
    </div>
  );
}
