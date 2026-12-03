import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type ConversationMessage = {
  role: "assistant" | "user";
  content: string;
};

function isConversationMessage(value: unknown): value is ConversationMessage {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    (candidate.role === "assistant" || candidate.role === "user") &&
    typeof candidate.content === "string" &&
    candidate.content.length > 0 &&
    candidate.content.length <= 1200
  );
}

export async function POST(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return NextResponse.json(
      { error: "Tài khoản chưa sẵn sàng. Quản trị viên cần cấu hình Supabase." },
      { status: 503 },
    );
  }

  const supabase = await createClient();
  const { data, error: authError } = await supabase.auth.getUser();
  if (authError || !data.user) {
    return NextResponse.json(
      { error: "Hồ sơ học chưa sẵn sàng. Hãy tải lại trang để thử lại." },
      { status: 401 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL;
  if (!apiKey || !model) {
    return NextResponse.json(
      { error: "AI chưa được cấu hình. Hãy thêm OPENAI_API_KEY và OPENAI_MODEL ở hosting." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Thiếu nội dung hội thoại." }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  if (
    (input.course !== "IELTS" && input.course !== "TOEIC") ||
    !Array.isArray(input.history) ||
    input.history.length === 0 ||
    input.history.length > 10 ||
    !input.history.every(isConversationMessage) ||
    input.history[input.history.length - 1].role !== "user"
  ) {
    return NextResponse.json({ error: "Lịch sử hội thoại không hợp lệ." }, { status: 400 });
  }

  const instructions = [
    "You are a warm, concise English speaking coach for a Vietnamese learner.",
    `The learner is practising ${input.course}.`,
    "Continue the conversation naturally in English, ask one follow-up question, and keep the response under 100 words.",
    "After replying, add a short Vietnamese feedback line correcting at most one important grammar or vocabulary issue.",
    "Do not claim to give an official IELTS band or TOEIC score.",
  ].join(" ");

  let providerResponse: Response;
  try {
    providerResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        instructions,
        input: input.history.map((message) => ({
          role: message.role,
          content: message.content,
        })),
        max_output_tokens: 220,
      }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    console.error("Speaking provider request failed", error);
    return NextResponse.json(
      { error: "Không kết nối được dịch vụ AI. Vui lòng thử lại sau." },
      { status: 502 },
    );
  }

  if (!providerResponse.ok) {
    console.error("Speaking provider returned status", providerResponse.status);
    return NextResponse.json(
      { error: "Dịch vụ AI chưa chấp nhận yêu cầu. Hãy kiểm tra model và API billing." },
      { status: 502 },
    );
  }

  const result = (await providerResponse.json()) as {
    output_text?: string;
    output?: Array<{
      type?: string;
      content?: Array<{ type?: string; text?: string }>;
    }>;
  };
  const reply =
    result.output_text ??
    result.output
      ?.filter((item) => item.type === "message")
      .flatMap((item) => item.content ?? [])
      .filter((item) => item.type === "output_text")
      .map((item) => item.text ?? "")
      .join("\n")
      .trim();

  if (!reply) {
    console.error("Speaking provider returned no text");
    return NextResponse.json(
      { error: "AI chưa tạo được câu trả lời. Vui lòng thử lại." },
      { status: 502 },
    );
  }

  return NextResponse.json({ reply });
}
