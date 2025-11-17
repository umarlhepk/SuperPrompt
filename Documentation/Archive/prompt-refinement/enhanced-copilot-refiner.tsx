"use client"

import { useState, useRef } from "react"
import { Sparkles, Check, X, Loader2, CornerDownLeft } from "lucide-react"
import { cn } from "@/lib/utils"

export default function EnhancedCopilotRefiner() {
  const [prompt, setPrompt] = useState("")
  const [refinedPrompt, setRefinedPrompt] = useState<string | null>(null)
  const [isRefining, setIsRefining] = useState(false)
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleRefine = () => {
    setIsRefining(true)

    // Simulate refinement process
    setTimeout(() => {
      const refined = prompt
        ? `${prompt} with detailed examples and step-by-step instructions`
        : "Please provide detailed examples and step-by-step instructions"

      setRefinedPrompt(refined)
      setIsRefining(false)
    }, 800)
  }

  const handleAccept = () => {
    if (refinedPrompt) {
      setPrompt(refinedPrompt)
      setRefinedPrompt(null)
    }
  }

  const handleDecline = () => {
    setRefinedPrompt(null)
  }

  // Tooltip component
  const Tooltip = ({ id, text }: { id: string; text: string }) =>
    activeTooltip === id ? (
      <div className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded bg-gray-800 px-2 py-1 text-[10px] font-medium text-white shadow-sm">
        {text}
        <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-gray-800"></div>
      </div>
    ) : null

  return (
    <div className="w-[300px]">
      {/* Input container */}
      <div className="relative flex items-center overflow-hidden rounded-md border border-border/30 bg-background shadow-sm transition-shadow duration-200 focus-within:border-primary/30 focus-within:shadow-[0_0_0_1px_rgba(var(--primary),0.1)]">
        <input
          ref={inputRef}
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Type additional requirements..."
          className="w-full bg-transparent px-3 py-1.5 text-xs leading-tight text-foreground outline-none placeholder:text-muted-foreground/70"
        />

        <div className="relative">
          <button
            onClick={handleRefine}
            disabled={isRefining}
            className={cn(
              "mr-2 flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground transition-colors",
              "hover:bg-primary/10 hover:text-primary",
              isRefining && "text-primary",
            )}
            onMouseEnter={() => setActiveTooltip("refine")}
            onMouseLeave={() => setActiveTooltip(null)}
          >
            {isRefining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span className="sr-only">Refine Prompt</span>
            <Tooltip id="refine" text="Refine Prompt" />
          </button>
        </div>
      </div>

      {/* Refined prompt suggestion (Copilot-style) */}
      {refinedPrompt && (
        <div className="mt-1.5 overflow-hidden rounded-md border border-border/30 bg-muted/20 shadow-sm transition-all">
          {/* Suggestion header */}
          <div className="border-b border-border/20 bg-muted/30 px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
            Suggested prompt refinement
          </div>

          {/* Suggestion content */}
          <div className="p-2.5 text-xs font-mono leading-relaxed text-foreground/90">{refinedPrompt}</div>

          {/* Action buttons */}
          <div className="flex items-center justify-end border-t border-border/20 bg-muted/30 px-2 py-1.5">
            <div className="relative mr-2">
              <button
                onClick={handleAccept}
                className="flex items-center rounded-sm px-2 py-0.5 text-[11px] font-medium text-green-600 hover:bg-green-50 hover:text-green-700"
                onMouseEnter={() => setActiveTooltip("accept")}
                onMouseLeave={() => setActiveTooltip(null)}
              >
                <Check className="mr-1 h-3 w-3" />
                Accept
                <CornerDownLeft className="ml-1 h-3 w-3 opacity-70" />
                <Tooltip id="accept" text="Accept (Enter)" />
              </button>
            </div>

            <div className="relative">
              <button
                onClick={handleDecline}
                className="flex items-center rounded-sm px-2 py-0.5 text-[11px] font-medium text-red-500 hover:bg-red-50 hover:text-red-600"
                onMouseEnter={() => setActiveTooltip("decline")}
                onMouseLeave={() => setActiveTooltip(null)}
              >
                <X className="mr-1 h-3 w-3" />
                Decline
                <Tooltip id="decline" text="Decline (Esc)" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

