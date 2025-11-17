"use client"

import { useState } from "react"
import { Sparkles, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

export default function PromptCard() {
  const [prompt, setPrompt] = useState("")
  const [isRefining, setIsRefining] = useState(false)

  const handleRefine = () => {
    if (!prompt.trim()) return
    setIsRefining(true)

    // Simulate refinement process - replace with actual API call
    setTimeout(() => {
      setIsRefining(false)
      // Handle the refined prompt here
    }, 800)
  }

  return (
    <Card className="w-[280px] overflow-hidden border-none shadow-md">
      <div className="flex items-center gap-1 p-2">
        <Input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter additional requirements..."
          className="h-7 rounded-sm border-0 bg-muted/40 text-xs shadow-none focus-visible:ring-1"
        />
        <Button
          size="sm"
          onClick={handleRefine}
          disabled={isRefining || !prompt}
          className="h-7 w-7 rounded-sm p-0"
          title="Refine Prompt"
        >
          {isRefining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          <span className="sr-only">Refine Prompt</span>
        </Button>
      </div>
    </Card>
  )
}

