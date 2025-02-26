"use client"

import React, { useEffect, useState } from 'react';
import { cn } from "../../lib/utils"

export interface ShineBorderProps {
  /**
   * The content to be wrapped with the shine border
   */
  children: React.ReactNode;
  
  /**
   * Additional class names to be applied to the container
   */
  className?: string;
  
  /**
   * Border radius of the shine effect
   * @default "0.5rem"
   */
  borderRadius?: string;
  
  /**
   * Width of the border
   * @default "1px"
   */
  borderWidth?: string;
  
  /**
   * Duration of the animation in seconds
   * @default 3
   */
  duration?: number;
  
  /**
   * Color of the shine effect
   * @default "rgba(255, 255, 255, 0.5)"
   */
  color?: string;
  
  /**
   * Whether the animation should run
   * @default true
   */
  animate?: boolean;
  
  /**
   * Optional click handler
   */
  onClick?: () => void;
}

/**
 * @name Shine Border
 * @description It is an animated background border effect component with easy to use and configurable props.
 * @param borderRadius defines the radius of the border.
 * @param borderWidth defines the width of the border.
 * @param duration defines the animation duration to be applied on the shining border
 * @param color a string or string array to define border color.
 * @param className defines the class name to be applied to the component
 * @param children contains react node elements.
 * @param onClick optional click handler for the component.
 */
export function ShineBorder({
  children,
  className,
  borderRadius = "0.5rem",
  borderWidth = "1px",
  duration = 3,
  color = "rgba(255, 255, 255, 0.5)",
  animate = true,
  onClick
}: ShineBorderProps) {
  const [position, setPosition] = useState(0);
  
  useEffect(() => {
    if (!animate) return;
    
    const interval = setInterval(() => {
      setPosition((prev) => (prev + 1) % 100);
    }, 50);
    
    return () => clearInterval(interval);
  }, [animate]);
  
  const gradientStyle = {
    backgroundImage: `linear-gradient(90deg, transparent, ${color}, transparent)`,
    backgroundSize: '200% 100%',
    backgroundPosition: `${position}% 0`,
    transition: 'background-position 0.1s ease-in-out',
  };
  
  return (
    <div 
      className={cn(
        "relative p-[1px] overflow-hidden",
        className
      )}
      style={{
        borderRadius,
      }}
      onClick={onClick}
    >
      <div 
        className="absolute inset-0 z-0"
        style={{
          ...gradientStyle,
          borderRadius,
        }}
      />
      <div 
        className="relative z-10 bg-background"
        style={{
          borderRadius: `calc(${borderRadius} - ${borderWidth})`,
        }}
      >
        {children}
      </div>
    </div>
  );
} 