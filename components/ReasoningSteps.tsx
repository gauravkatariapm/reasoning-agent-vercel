
"use client";

import { Brain } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ReasoningStepsProps {
  text: string;
  isStreaming: boolean;
}

export function ReasoningSteps({ text, isStreaming }: ReasoningStepsProps) {
  if (!text) return null;

  return (
    <div className="slide-up w-full">
      <div className="flex items-center gap-2 mb-3">
        <Brain className="h-4 w-4 text-primary" />
        <span className="text-xs font-semibold text-primary uppercase tracking-widest" style={{ fontFamily: 'Syne, sans-serif' }}>
          Reasoning
        </span>
        {isStreaming && (
          <Badge variant="outline" className="text-[10px] border-primary/30 text-primary animate-pulse ml-1">
            thinking...
          </Badge>
        )}
      </div>
      <div className="relative border border-border rounded-lg bg-card p-4 overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary/30 rounded-l-lg" />
        <div className="pl-3">
          <pre className="thinking-text whitespace-pre-wrap break-words">
            {text}
            {isStreaming && <span className="cursor-blink ml-0.5">▋</span>}
          </pre>
        </div>
      </div>
    </div>
  );
}
