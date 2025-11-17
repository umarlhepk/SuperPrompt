"use client"

import type React from "react"

import { useState } from "react"
import { Sparkles, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"

export default function PromptRefinementCard() {
  const [prompt, setPrompt] = useState("")
  const [isRefining, setIsRefining] = useState(false)

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value)
  }

  const handleRefinePrompt = async () => {
    if (!prompt.trim()) return

    setIsRefining(true)

    // Simulate refinement process
    setTimeout(() => {
      // This is where you would integrate with an actual LLM API
      const refinedPrompt = `${prompt}\n\nPlease provide detailed information and specific examples.`
      setPrompt(refinedPrompt)
      setIsRefining(false)
    }, 1500)
  }

  return (
    <Card className="w-full max-w-md border-border/30 shadow-sm">
      <CardContent className="p-3">
        <div className="flex flex-col gap-2">
          <Textarea
            placeholder="Enter your prompt..."
            className="min-h-[100px] resize-none border-border/40 text-sm"
            value={prompt}
            onChange={handlePromptChange}
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={handleRefinePrompt}
              disabled={!prompt || isRefining}
              className="h-6 gap-1.5 rounded-md px-3 text-xs font-medium"
            >
              {isRefining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              Refine Prompt
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

