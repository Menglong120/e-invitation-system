'use client';

import type { CSSProperties } from 'react';

export function GuestNameFrame({
  label,
  name,
  color,
  mutedColor,
}: {
  label?: string;
  name: string;
  color?: string;
  mutedColor?: string;
}) {
  const textStyle: CSSProperties = color ? { color } : {};
  return (
    <div className="flex flex-col items-center">
      {label && (
        <span className="text-xs font-medium mb-1" style={mutedColor ? { color: mutedColor } : {}}>
          {label}
        </span>
      )}
      <div
        className="relative w-64 sm:w-80 mx-auto select-none"
        style={{ aspectRatio: '1280 / 720' }}
      >
        <img
          src="/images/GuestNameFrame.png"
          alt=""
          aria-hidden
          className="w-full h-full object-contain pointer-events-none"
        />
        <div
          className="absolute left-1/2 top-[56%] w-[74%] -translate-x-1/2 -translate-y-1/2 text-center font-bold text-sm sm:text-base leading-snug truncate px-2"
          style={textStyle}
          title={name}
        >
          {name}
        </div>
      </div>
    </div>
  );
}
