import React from "react";
import { HelpCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./popover";
import { Button } from "./button";

interface HelpPopoverProps {
  /**
   * The content to display in the popover
   */
  content: React.ReactNode;
  
  /**
   * Additional class names for the trigger button
   */
  className?: string;
  
  /**
   * The side to align the popover
   * @default "top"
   */
  side?: "top" | "right" | "bottom" | "left";
  
  /**
   * The alignment of the popover
   * @default "center"
   */
  align?: "start" | "center" | "end";
}

/**
 * A help popover component that displays information when clicked
 */
export function HelpPopover({
  content,
  className,
  side = "top",
  align = "center",
}: HelpPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={`h-6 w-6 ${className}`}
        >
          <HelpCircle className="h-4 w-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-4"
        side={side}
        align={align}
      >
        {content}
      </PopoverContent>
    </Popover>
  );
} 