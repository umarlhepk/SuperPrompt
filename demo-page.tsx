import PromptAnalysisWorkflow from "./prompt-analysis"

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container py-10">
        <h1 className="text-3xl font-bold mb-6">Prompt Analysis & Refinement</h1>
        <p className="text-muted-foreground mb-10">
          This demo showcases the prompt analysis and refinement workflow. Type in the textarea below and press Tab to
          trigger the analysis.
        </p>

        <PromptAnalysisWorkflow />
      </div>
    </div>
  )
}

