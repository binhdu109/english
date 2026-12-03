import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const isConfigured = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { error: "Hồ sơ học chưa sẵn sàng. Hãy tải lại trang." };
  return { supabase, user: data.user };
}

export async function GET() {
  if (!isConfigured()) {
    return NextResponse.json({ error: "Supabase chưa được cấu hình." }, { status: 503 });
  }

  const auth = await getAuthenticatedClient();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: 401 });

  const { data, error } = await auth.supabase
    .from("learning_progress")
    .select("course, completed_lessons, updated_at")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (error) {
    console.error("Unable to load learner progress", error.message);
    return NextResponse.json({ error: "Không tải được tiến độ học." }, { status: 500 });
  }

  return NextResponse.json({ progress: data });
}

export async function PATCH(request: Request) {
  if (!isConfigured()) {
    return NextResponse.json({ error: "Supabase chưa được cấu hình." }, { status: 503 });
  }

  const auth = await getAuthenticatedClient();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu tiến độ không hợp lệ." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Thiếu dữ liệu tiến độ." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  if (
    (input.course !== "IELTS" && input.course !== "TOEIC") ||
    typeof input.completedLessons !== "number" ||
    !Number.isInteger(input.completedLessons) ||
    input.completedLessons < 0 ||
    input.completedLessons > 10000
  ) {
    return NextResponse.json({ error: "Giá trị tiến độ không hợp lệ." }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("learning_progress")
    .upsert(
      {
        user_id: auth.user.id,
        course: input.course,
        completed_lessons: input.completedLessons,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    )
    .select("course, completed_lessons, updated_at")
    .single();

  if (error) {
    console.error("Unable to save learner progress", error.message);
    return NextResponse.json({ error: "Không lưu được tiến độ học." }, { status: 500 });
  }

  return NextResponse.json({ progress: data });
}
