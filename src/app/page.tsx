'use client';

import React, { useState, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
import Squares from '@/components/screens/S1/Squares';
import Header from '@/components/features/header';
import MenuFeature from '@/components/features/menu';
import SocialLinks from '@/components/features/socialmedia/SocialLinks';

const SnowGlobe = dynamic(
  () => import('@/components/features/snowglobe/SnowGlobe'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-white/20 border-t-[#8B6DFF] rounded-full animate-spin" />
      </div>
    ),
  }
);

const DEFAULT_TITLE = 'Hello World';

export default function Home() {
  const [headerTitle, setHeaderTitle] = useState(DEFAULT_TITLE);

  const handleMenuItemHover = useCallback((label: string) => {
    setHeaderTitle(label);
  }, []);

  const handleMenuClose = useCallback(() => {
    setHeaderTitle(DEFAULT_TITLE);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Background: Animated Squares */}
      <div className="absolute inset-0 z-0">
        <Squares
          speed={0.5}
          squareSize={40}
          direction="diagonal"
          borderColor="#450d72"
          hoverFillColor="#6c6b8e"
        />
      </div>

      {/* Content layer */}
      <div className="relative z-10 w-full h-full flex flex-col pointer-events-none">
        {/* Top bar: Header (center) + Social (right) */}
        <div className="flex items-center justify-between px-8 pt-8 pb-4">
          {/* Spacer for left side (menu toggle is in its own absolute layer) */}
          <div className="w-32" />

          {/* Center: Header */}
          <Header title={headerTitle} />

          {/* Right: Social Links */}
          <SocialLinks />
        </div>

        {/* Center: Snow Globe */}
        <div className="flex-1 flex items-center justify-center">
          <div className="w-[min(70vh,70vw)] h-[min(70vh,70vw)] max-w-[600px] max-h-[600px]">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-16 h-16 border-4 border-white/20 border-t-[#8B6DFF] rounded-full animate-spin" />
                </div>
              }
            >
              <SnowGlobe />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Menu overlay (absolute positioned, on top of everything) */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <MenuFeature onItemHover={handleMenuItemHover} onMenuClose={handleMenuClose} />
      </div>
    </div>
  );
}
