'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface BookServiceButtonProps {
  serviceId: string;
  serviceName: string;
  className?: string;
  label?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'link' | 'destructive' | 'secondary';
  icon?: React.ReactNode;
  onClick?: () => void;
}

export default function BookServiceButton({
  serviceId,
  serviceName,
  className,
  label = 'Book Ganesh',
  variant = 'default',
  icon,
  onClick
}: BookServiceButtonProps) {
  const handleClick = () => {
    const event = new CustomEvent('trigger-booking', {
      detail: { serviceId, serviceName }
    });
    window.dispatchEvent(event);
    if (onClick) {
      onClick();
    }
  };

  return (
    <Button
      onClick={handleClick}
      variant={variant}
      className={className}
    >
      {icon}
      {label}
    </Button>
  );
}
