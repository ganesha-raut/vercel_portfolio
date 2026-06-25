'use client';

import { useState, useEffect } from 'react';

export function useThemeColor() {
  const [themeColor, setThemeColor] = useState('violet');

  useEffect(() => {
    const handleThemeColorChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setThemeColor(customEvent.detail);
    };

    window.addEventListener('theme-color-change', handleThemeColorChange);

    // Initial read
    const stored = localStorage.getItem('portfolio-theme-color') || 'violet';
    setThemeColor(stored);

    return () => {
      window.removeEventListener('theme-color-change', handleThemeColorChange);
    };
  }, []);

  const changeThemeColor = (color: string) => {
    localStorage.setItem('portfolio-theme-color', color);
    setThemeColor(color);

    // Remove previous theme classes
    document.documentElement.classList.forEach((cls) => {
      if (cls.startsWith('theme-')) {
        document.documentElement.classList.remove(cls);
      }
    });

    if (color !== 'violet') {
      document.documentElement.classList.add(`theme-${color}`);
    }

    // Dispatch event to sync other components
    window.dispatchEvent(new CustomEvent('theme-color-change', { detail: color }));
  };

  return { themeColor, changeThemeColor };
}
