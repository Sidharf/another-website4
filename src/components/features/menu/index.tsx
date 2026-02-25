'use client';

import React from 'react';
import StaggeredMenu from './StaggeredMenu';

const menuItems = [
  { label: 'Home', ariaLabel: 'Go to home page', link: '#' },
  { label: 'About', ariaLabel: 'Learn about us', link: '#' },
  { label: 'Services', ariaLabel: 'View our services', link: '#' },
  { label: 'Contact', ariaLabel: 'Get in touch', link: '#' },
];

interface MenuFeatureProps {
  onItemHover?: (label: string) => void;
  onMenuClose?: () => void;
}

const MenuFeature: React.FC<MenuFeatureProps> = ({ onItemHover, onMenuClose }) => {
  return (
    <StaggeredMenu
      position="right"
      items={menuItems}
      displaySocials={false}
      displayItemNumbering={true}
      menuButtonColor="#ffffff"
      openMenuButtonColor="#fff"
      changeMenuColorOnOpen={true}
      colors={['#B19EEF', '#5227FF']}
      accentColor="#8B6DFF"
      isFixed={false}
      onItemHover={onItemHover}
      onMenuClose={onMenuClose}
    />
  );
};

export default MenuFeature;
