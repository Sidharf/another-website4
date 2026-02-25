'use client';

import React from 'react';
import Shuffle from './Shuffle';

interface HeaderProps {
  title: string;
}

const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <div className="flex items-center justify-center pointer-events-auto">
      <Shuffle
        key={title}
        text={title}
        shuffleDirection="right"
        duration={0.35}
        animationMode="evenodd"
        shuffleTimes={1}
        ease="power3.out"
        stagger={0.03}
        threshold={0.1}
        triggerOnce={false}
        triggerOnHover
        respectReducedMotion={true}
        loop={false}
        loopDelay={0}
        tag="h1"
      />
    </div>
  );
};

export default Header;
