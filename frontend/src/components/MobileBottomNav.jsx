import React from 'react';
import { House, MagnifyingGlass, Heart, Waveform } from '@phosphor-icons/react';

export default function MobileBottomNav({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: House },
    { id: 'search', label: 'Search', icon: MagnifyingGlass },
    { id: 'library', label: 'Library', icon: Heart },
    { id: 'taste', label: 'Taste', icon: Waveform }
  ];

  return (
    <nav className="floating-bottom-dock liquid-glass with-refraction" aria-label="Mobile Navigation Dock">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`dock-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
          >
            <div className="dock-icon-wrapper">
              <Icon size={20} weight={isActive ? 'fill' : 'regular'} />
            </div>
            <span className="dock-nav-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
