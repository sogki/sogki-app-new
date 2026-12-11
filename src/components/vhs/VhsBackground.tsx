import React from 'react';

export const VhsBackground: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden bg-[#07070b]"
      aria-hidden
      style={{ contain: 'strict' }}
    >
      <div className="vhs-wash absolute inset-0" />
      <div className="vhs-scanlines absolute inset-0" />
      <div className="vhs-grain absolute inset-0" />
      <div className="absolute inset-x-0 top-0 h-px bg-white/[0.06]" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-white/[0.06]" />
    </div>
  );
};
