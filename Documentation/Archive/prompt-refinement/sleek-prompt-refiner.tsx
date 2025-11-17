"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

export default function SleekPromptRefiner() {
  const [prompt, setPrompt] = useState("")
  const [isRefining, setIsRefining] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleRefine = () => {
    if (!prompt.trim()) return
    setIsRefining(true)

    // Simulate refinement process
    setTimeout(() => {
      setIsRefining(false)
      // Handle refined prompt here
    }, 800)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && prompt.trim()) {
      handleRefine()
    }
  }

  useEffect(() => {
    // Auto-focus the input when component mounts
    inputRef.current?.focus()
  }, [])

  return (
    <div className="relative flex w-[260px] items-center">
      {/* Floating container with subtle gradient */}
      <div
        className={cn(
          "relative flex w-full items-center overflow-hidden rounded-full bg-gradient-to-r from-background to-background/90 px-3 py-1.5 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.1)] transition-all duration-300",
          isFocused && "shadow-[0_2px_14px_-2px_rgba(0,0,0,0.15)]",
          isRefining && "shadow-[0_2px_14px_-2px_rgba(0,0,0,0.15)]",
        )}
      >
        {/* Input field with no visible border */}
        <input
          ref={inputRef}
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder="Additional requirements..."
          className="w-full bg-transparent text-xs leading-tight text-foreground outline-none placeholder:text-muted-foreground/70"
        />

        {/* Sleek button that appears as part of the design */}
        <button
          onClick={handleRefine}
          disabled={isRefining || !prompt}
          className={cn(
            "ml-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/90 text-primary-foreground transition-all duration-300",
            "hover:bg-primary hover:shadow-[0_0_10px_rgba(var(--primary),0.3)]",
            "disabled:opacity-40 disabled:hover:bg-primary/90 disabled:hover:shadow-none",
            isRefining && "animate-pulse",
          )}
          title="Refine Prompt"
        >
          <Sparkles className="h-3 w-3" />
          <span className="sr-only">Refine Prompt</span>
        </button>
      </div>

      {/* Subtle glow effect when active */}
      {(isFocused || isRefining) && <div className="absolute inset-0 -z-10 rounded-full bg-primary/5 blur-md" />}
    </div>
  )
}

