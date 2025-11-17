"use client"

import { useState, useRef } from "react"
import { Sparkles, Check, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export default function CopilotStyleRefiner() {
  const [prompt, setPrompt] = useState("")
  const [refinedPrompt, setRefinedPrompt] = useState<string | null>(null)
  const [isRefining, setIsRefining] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleRefine = () => {
    setIsRefining(true)

    // Simulate refinement process - replace with actual API call
    setTimeout(() => {
      // Example of a refined prompt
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

  return (
    <div className="w-[300px]">
      {/* Input container */}
      <div className="relative flex items-center rounded-md border border-border/40 bg-background shadow-sm">
        <input
          ref={inputRef}
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Type additional requirements..."
          className="w-full rounded-md bg-transparent px-3 py-1.5 text-xs leading-tight text-foreground outline-none placeholder:text-muted-foreground/70"
        />

        <button
          onClick={handleRefine}
          disabled={isRefining}
          className={cn(
            "mr-1.5 flex h-5 w-5 items-center justify-center rounded-sm text-muted-foreground transition-colors",
            "hover:bg-primary/10 hover:text-primary",
            isRefining && "text-primary",
          )}
          title="Refine Prompt"
        >
          {isRefining ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
          <span className="sr-only">Refine Prompt</span>
        </button>
      </div>

      {/* Refined prompt suggestion (Copilot-style) */}
      {refinedPrompt && (
        <div className="mt-1.5 overflow-hidden rounded-md border border-border/40 bg-muted/30 shadow-sm">
          {/* Suggestion header */}
          <div className="border-b border-border/30 bg-muted/50 px-2 py-1 text-[10px] font-medium text-muted-foreground">
            Suggested prompt refinement
          </div>

          {/* Suggestion content */}
          <div className="p-2 text-xs font-mono text-foreground/90">{refinedPrompt}</div>

          {/* Action buttons */}
          <div className="flex justify-end border-t border-border/30 bg-muted/50 px-1 py-1">
            <button
              onClick={handleAccept}
              className="mr-1 rounded-sm p-1 text-green-600 hover:bg-green-100"
              title="Accept"
            >
              <Check className="h-3.5 w-3.5" />
              <span className="sr-only">Accept</span>
            </button>
            <button onClick={handleDecline} className="rounded-sm p-1 text-red-600 hover:bg-red-100" title="Decline">
              <X className="h-3.5 w-3.5" />
              <span className="sr-only">Decline</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

