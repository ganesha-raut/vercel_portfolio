'use client';

import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Palette, Check } from 'lucide-react';
import { useThemeColor } from '@/hooks/use-theme-color';

const themePresets = [
  {
    id: 'violet',
    name: 'Violet (Default)',
    colors: ['#8b5cf6', '#06b6d4', '#ec4899'],
    bgClass: 'bg-violet-500',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    colors: ['#10b981', '#0ea5e9', '#f59e0b'],
    bgClass: 'bg-emerald-500',
  },
  {
    id: 'rose',
    name: 'Rose',
    colors: ['#f43f5e', '#a855f7', '#eab308'],
    bgClass: 'bg-rose-500',
  },
  {
    id: 'amber',
    name: 'Amber',
    colors: ['#f59e0b', '#ef4444', '#10b981'],
    bgClass: 'bg-amber-500',
  },
  {
    id: 'blue',
    name: 'Blue',
    colors: ['#3b82f6', '#6366f1', '#06b6d4'],
    bgClass: 'bg-blue-500',
  },
];

export default function ThemeColorCustomizer() {
  const { themeColor, changeThemeColor } = useThemeColor();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground hover:bg-foreground/10 rounded-lg cursor-pointer transition-transform duration-300 hover:rotate-12"
          aria-label="Customize theme colors"
        >
          <Palette className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-64 p-4 rounded-xl border border-border bg-card/95 backdrop-blur-md shadow-xl"
      >
        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-bold text-foreground leading-none">Theme Customizer</h4>
            <p className="text-xs text-muted-foreground mt-1">Select an accent color palette</p>
          </div>
          <div className="h-px bg-border/60" />
          <div className="flex flex-col gap-1.5">
            {themePresets.map((preset) => {
              const isActive = themeColor === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => changeThemeColor(preset.id)}
                  className={`flex items-center justify-between w-full p-2 rounded-lg text-left transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-violet-500/10 border border-violet-500/20 text-foreground font-semibold shadow-xs'
                      : 'hover:bg-foreground/5 border border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {/* Colors Preview Dot Grid */}
                    <div className="flex -space-x-1.5">
                      {preset.colors.map((color, cIdx) => (
                        <div
                          key={cIdx}
                          className="w-3.5 h-3.5 rounded-full border border-card ring-1 ring-black/5"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <span className="text-xs">{preset.name}</span>
                  </div>
                  {isActive && <Check className="h-3.5 w-3.5 text-violet-500" />}
                </button>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
