import * as React from "react";
import { useState, useEffect, useRef } from "react";

// Icons
const SparklesIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  </svg>
);

const CloseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const CheckmarkIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const LoadingSpinner = () => (
  <svg
    className="animate-spin"
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

interface PromptRefinementProps {
  onSubmit?: (prompt: string) => void;
  onRefinementRequest?: (prompt: string) => Promise<string>;
  placeholder?: string;
  initialValue?: string;
  onClose?: () => void;
}

export function PromptRefinement({
  onSubmit,
  onRefinementRequest,
  placeholder = "Working on your text...",
  initialValue = "",
  onClose,
}: PromptRefinementProps) {
  const [inputValue, setInputValue] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefined, setIsRefined] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus the textarea on mount
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Auto-enhance on mount if there's initial text
  useEffect(() => {
    if (initialValue && initialValue.trim() && onRefinementRequest) {
      handleRefinement();
    }
  }, [initialValue, onRefinementRequest]);

  // Handle refinement request
  const handleRefinement = async () => {
    if (!onRefinementRequest || !inputValue.trim() || isLoading) return;
    
    setIsLoading(true);
    try {
      const refinedPrompt = await onRefinementRequest(inputValue);
      setInputValue(refinedPrompt);
      setIsRefined(true);
      setShowSuccess(true);
      
      // Auto-submit the refined text after showing success
      setTimeout(() => {
        if (onSubmit) {
          onSubmit(refinedPrompt);
        }
      }, 1500);
    } catch (error) {
      console.error("Error refining prompt:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col rounded-lg overflow-hidden bg-background border border-border">
      {/* Header */}
      <div className="flex items-center justify-between py-2 px-3 border-b border-border bg-background">
        <div className="flex items-center">
          <SparklesIcon />
          <span className="text-sm font-medium ml-2">SuperPrompt</span>
        </div>
        <button className="ghost" onClick={onClose}>
          <CloseIcon />
          <span className="sr-only">Close</span>
        </button>
      </div>
      
      {/* Content area */}
      <div className="p-3">
        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsRefined(false);
            setShowSuccess(false);
          }}
          placeholder={placeholder}
          rows={3}
          className="mb-1"
        />
        
        {showSuccess ? (
          <div className="flex items-center py-2 px-3 rounded-lg bg-muted text-sm mt-2">
            <CheckmarkIcon />
            <span className="ml-2">Text enhanced successfully</span>
          </div>
        ) : (
          <div className="flex justify-end">
            <button 
              className="primary" 
              onClick={handleRefinement}
              disabled={isLoading || !inputValue.trim()}
            >
              {isLoading ? <LoadingSpinner /> : <SparklesIcon />}
              <span className="ml-2">{isRefined ? "Enhance Again" : "Enhance"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 