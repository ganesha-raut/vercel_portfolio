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
  description?: string;
  onClick?: () => void;
}

export default function BookServiceButton({
  serviceId,
  serviceName,
  className,
  label = 'Book Ganesh',
  variant = 'default',
  icon,
  description,
  onClick
}: BookServiceButtonProps) {
  const handleClick = () => {
    const event = new CustomEvent('trigger-booking', {
      detail: { serviceId, serviceName, description }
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
