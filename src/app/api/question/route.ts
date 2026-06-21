import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";
import { checkRateLimit } from "@/hooks/redis";

const HTML_TAG_REGEX = /<[^>]*>/;
const SLUG_REGEX = /^[a-zA-Z0-9-]{1,30}$/;

function errorResponse(status: number) {
  const res = NextResponse.json({ error: "Something went wrong" }, { status });
  res.headers.set("X-Content-Type-Options", "nosniff");
  return res;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";

    const allowed = await checkRateLimit("question", ip, 5, 600);
    if (!allowed) {
      return errorResponse(429);
    }

    const body = await req.json();
    const boardSlug = String(body.board_slug ?? "").trim();
    const content = String(body.content ?? "").trim();

    if (!SLUG_REGEX.test(boardSlug)) {
      return errorResponse(400);
    }

    if (content.length < 5) {
      return errorResponse(400);
    }

    if (HTML_TAG_REGEX.test(content)) {
      return errorResponse(400);
    }

    const { data, error } = await supabaseServer
      .from("questions")
      .insert({ board_slug: boardSlug, content })
      .select("id, question_token")
      .single();

    if (error || !data) {
      return errorResponse(500);
    }

    const res = NextResponse.json(
      { id: data.id, board_slug: boardSlug, content },
      { status: 201 }
    );

    res.cookies.set(`qt_${data.id}`, data.question_token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
    });
    res.headers.set("X-Content-Type-Options", "nosniff");

    return res;
  } catch {
    return errorResponse(500);
  }
}