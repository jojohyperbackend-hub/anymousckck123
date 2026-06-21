import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { supabaseServer } from "@/lib/supabase-server";
import { checkRateLimit } from "@/hooks/redis";

const HTML_TAG_REGEX = /<[^>]*>/;

function errorResponse(status: number) {
  const res = NextResponse.json({ error: "Something went wrong" }, { status });
  res.headers.set("X-Content-Type-Options", "nosniff");
  return res;
}

function hashBoardSecret(slug: string) {
  return createHash("sha256")
    .update(slug + process.env.BOARD_SECRET_SALT)
    .digest("hex");
}

async function verifyOwner(id: string, req: NextRequest) {
  const secret = req.cookies.get("board_secret")?.value;
  if (!secret) return false;

  const { data } = await supabaseServer
    .from("questions")
    .select("board_slug")
    .eq("id", id)
    .single();

  if (!data) return false;

  return hashBoardSecret(data.board_slug) === secret;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";

    const allowed = await checkRateLimit("answer", ip, 20, 60);
    if (!allowed) {
      return errorResponse(429);
    }

    const isOwner = await verifyOwner(id, req);
    if (!isOwner) {
      return errorResponse(403);
    }

    const body = await req.json();
    const answer = String(body.answer ?? "").trim();

    if (answer.length < 1) {
      return errorResponse(400);
    }

    if (HTML_TAG_REGEX.test(answer)) {
      return errorResponse(400);
    }

    const { error } = await supabaseServer
      .from("questions")
      .update({ answer })
      .eq("id", id);

    if (error) {
      return errorResponse(500);
    }

    const res = NextResponse.json({ id, answer }, { status: 201 });
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  } catch {
    return errorResponse(500);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";

    const allowed = await checkRateLimit("answer", ip, 20, 60);
    if (!allowed) {
      return errorResponse(429);
    }

    const isOwner = await verifyOwner(id, req);
    if (!isOwner) {
      return errorResponse(403);
    }

    const body = await req.json();
    const answer = String(body.answer ?? "").trim();

    if (answer.length < 1) {
      return errorResponse(400);
    }

    if (HTML_TAG_REGEX.test(answer)) {
      return errorResponse(400);
    }

    const { error } = await supabaseServer
      .from("questions")
      .update({ answer })
      .eq("id", id);

    if (error) {
      return errorResponse(500);
    }

    const res = NextResponse.json({ id, answer }, { status: 200 });
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  } catch {
    return errorResponse(500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";

    const allowed = await checkRateLimit("answer", ip, 20, 60);
    if (!allowed) {
      return errorResponse(429);
    }

    const isOwner = await verifyOwner(id, req);
    if (!isOwner) {
      return errorResponse(403);
    }

    const { error } = await supabaseServer
      .from("questions")
      .update({ answer: null })
      .eq("id", id);

    if (error) {
      return errorResponse(500);
    }

    const res = NextResponse.json({ id }, { status: 200 });
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  } catch {
    return errorResponse(500);
  }
}