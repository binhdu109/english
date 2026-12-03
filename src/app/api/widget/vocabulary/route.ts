import { NextResponse } from "next/server";
import {
  ieltsWords,
  toeicWords,
  type Course,
} from "@/lib/learning-data";

export function GET(request: Request) {
  const requestedCourse = new URL(request.url)
    .searchParams.get("course")
    ?.toUpperCase();

  if (requestedCourse && requestedCourse !== "IELTS" && requestedCourse !== "TOEIC") {
    return NextResponse.json(
      { error: "course must be IELTS or TOEIC" },
      { status: 400 },
    );
  }

  const course: Course = requestedCourse === "IELTS" ? "IELTS" : "TOEIC";
  const words = course === "IELTS" ? ieltsWords : toeicWords;

  return NextResponse.json(
    { course, words },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
