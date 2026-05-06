import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const { query } = await req.json();

  if (!query) {
    return new Response(JSON.stringify({ error: "Query is required" }), { status: 400 });
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
  });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const result = await model.generateContentStream(
          `You are a powerful reasoning agent. Carefully analyze the following query, think through it step by step with clear reasoning, then provide a well-structured final answer.

Query: ${query}

Structure your response as:
1. First show your reasoning process
2. Then provide a clear "## Final Answer" section`
        );

        let fullText = "";

        for await (const chunk of result.stream) {
          const text = chunk.text();
          fullText += text;

          const answerMarker = fullText.indexOf("## Final Answer");

          if (answerMarker !== -1) {
            const thinkingPart = fullText.slice(0, answerMarker);
            const answerPart = fullText.slice(answerMarker);

            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "thinking", text: thinkingPart })}\n\n`
              )
            );
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "answer", text: answerPart })}\n\n`
              )
            );
            fullText = "";
          }
        }

        if (fullText) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "thinking", text: fullText })}\n\n`
            )
          );
        }

        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
        controller.close();
      } catch (error) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", text: "Something went wrong. Check your API key." })}\n\n`
          )
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
