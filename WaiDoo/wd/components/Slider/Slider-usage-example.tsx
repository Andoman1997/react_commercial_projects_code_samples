/**
 * Slider - Animated Tab Navigation
 * 
 * Demonstrates an animated tab slider with:
 * - Smooth scrolling
 * - Active indicator animation
 * - Mouse wheel support
 * - Dynamic tab widths
 */

import React, { useState } from 'react';
import { Slider } from './Slider';

function TabNavigation() {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    { id: 0, title: 'Dashboard', badge: '3' },
    { id: 1, title: 'Messages', badge: '12' },
    { id: 2, title: 'Settings' },
    { id: 3, title: 'Profile' },
  ];

  return (
    <div>
      <Slider
        buttons={tabs}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        layoutOptions={{
          activeBackgroundColor: '#50528C',
          backgroundColor: '#F1F1F6',
          tabTextColor: '#7F80AA',
          tabTextActiveColor: '#FFFFFF',
          sliderHeight: 48,
        }}
      />
      <div style={{ padding: '24px' }}>
        {activeTab === 0 && <div>Dashboard Content</div>}
        {activeTab === 1 && <div>Messages Content</div>}
        {activeTab === 2 && <div>Settings Content</div>}
        {activeTab === 3 && <div>Profile Content</div>}
      </div>
    </div>
  );
}

export default TabNavigation;

