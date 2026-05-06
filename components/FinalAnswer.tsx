
"use client";

import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ReactMarkdown from "react-markdown";

interface FinalAnswerProps {
  text: string;
  isStreaming: boolean;
}

export function FinalAnswer({ text, isStreaming }: FinalAnswerProps) {
  if (!text) return null;

  return (
    <div className="slide-up w-full">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-xs font-semibold text-primary uppercase tracking-widest" style={{ fontFamily: 'Syne, sans-serif' }}>
          Final Answer
        </span>
        {isStreaming && (
          <Badge variant="outline" className="text-[10px] border-primary/30 text-primary animate-pulse ml-1">
            writing...
          </Badge>
        )}
      </div>
      <div className="border border-primary/20 rounded-lg bg-card p-5 glow">
        <div className="answer-text">
          <ReactMarkdown>{text.replace("## Final Answer", "").trim()}</ReactMarkdown>
          {isStreaming && <span className="cursor-blink ml-0.5 text-primary">▋</span>}
        </div>
      </div>
    </div>
  );
}
