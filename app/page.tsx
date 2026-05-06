"use client";

import { useState } from "react";
import { QueryInput } from "@/components/QueryInput";
import { ReasoningSteps } from "@/components/ReasoningSteps";
import { FinalAnswer } from "@/components/FinalAnswer";
import { AlertCircle } from "lucide-react";

interface AgentState {
  thinking: string;
  answer: string;
  isLoading: boolean;
  isThinkingStreaming: boolean;
  isAnswerStreaming: boolean;
  error: string | null;
}

export default function Home() {
  const [state, setState] = useState<AgentState>({
    thinking: "",
    answer: "",
    isLoading: false,
    isThinkingStreaming: false,
    isAnswerStreaming: false,
    error: null,
  });

  const handleQuery = async (query: string) => {
    setState({
      thinking: "",
      answer: "",
      isLoading: true,
      isThinkingStreaming: true,
      isAnswerStreaming: false,
      error: null,
    });

    try {
      const res = await fetch("/api/reason", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) throw new Error("API error");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No reader");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const data = JSON.parse(line.replace("data: ", ""));

          if (data.type === "thinking") {
            setState((prev) => ({
              ...prev,
              thinking: prev.thinking + data.text,
              isThinkingStreaming: true,
            }));
          } else if (data.type === "answer") {
            setState((prev) => ({
              ...prev,
              answer: prev.answer + data.text,
              isThinkingStreaming: false,
              isAnswerStreaming: true,
            }));
          } else if (data.type === "done") {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              isThinkingStreaming: false,
              isAnswerStreaming: false,
            }));
          } else if (data.type === "error") {
            setState((prev) => ({
              ...prev,
              isLoading: false,
              isThinkingStreaming: false,
              isAnswerStreaming: false,
              error: data.text,
            }));
          }
        }
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        isThinkingStreaming: false,
        isAnswerStreaming: false,
        error: "Something went wrong. Check your API key and try again.",
      }));
    }
  };

  return (
    <main className="min-h-screen grid-bg">
      <div className="max-w-3xl mx-auto px-4 py-16 space-y-10">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary text-xs font-mono uppercase tracking-widest mb-4">
            <div className="h-px w-8 bg-primary/50" />
            Powered by Gemini
            <div className="h-px w-8 bg-primary/50" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight" style={{ fontFamily: "Syne, sans-serif" }}>
            AI Reasoning Agent
          </h1>
          <p className="text-muted-foreground text-sm font-mono">
            Watch the model think through your question step by step, then deliver a structured answer.
          </p>
        </div>

        <QueryInput onSubmit={handleQuery} isLoading={state.isLoading} />

        {state.error && (
          <div className="flex items-center gap-2 text-red-400 text-sm border border-red-400/20 rounded-lg px-4 py-3 bg-red-400/5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-mono">{state.error}</span>
          </div>
        )}

        <ReasoningSteps text={state.thinking} isStreaming={state.isThinkingStreaming} />
        <FinalAnswer text={state.answer} isStreaming={state.isAnswerStreaming} />
      </div>
    </main>
  );
}