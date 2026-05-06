"use client";

import { useState, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowRight, Loader2 } from "lucide-react";

interface QueryInputProps {
  onSubmit: (query: string) => void;
  isLoading: boolean;
}

const EXAMPLE_QUERIES = [
  "Is it better to optimize for speed or accuracy in ML models?",
  "Explain why the Monty Hall problem works",
  "Should I use REST or GraphQL for my new API?",
];

export function QueryInput({ onSubmit, isLoading }: QueryInputProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = () => {
    if (!query.trim() || isLoading) return;
    onSubmit(query.trim());
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
  };

  return (
    <div className="w-full space-y-4">
      <div className="relative">
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything that requires careful reasoning..."
          className="min-h-[120px] resize-none bg-card border-border text-foreground placeholder:text-muted-foreground text-sm pr-14 focus-visible:ring-primary/50 font-mono"
          disabled={isLoading}
        />
        <Button
          onClick={handleSubmit}
          disabled={!query.trim() || isLoading}
          size="icon"
          className="absolute bottom-3 right-3 h-8 w-8 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          {isLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>
      <div className="flex gap-2 flex-wrap">
        {EXAMPLE_QUERIES.map((eq) => (
          <button
            key={eq}
            onClick={() => setQuery(eq)}
            disabled={isLoading}
            className="text-xs text-muted-foreground hover:text-primary border border-border hover:border-primary/50 rounded-md px-2.5 py-1 transition-colors disabled:opacity-50 font-mono"
          >
            {eq.length > 40 ? eq.slice(0, 40) + "…" : eq}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground font-mono">⌘ + Enter to submit</p>
    </div>
  );
}
