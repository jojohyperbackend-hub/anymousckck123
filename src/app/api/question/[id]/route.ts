import { NextRequest, NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase-server";

const HTML_TAG_REGEX = /<[^>]*>/;

function errorResponse(status: number) {
  const res = NextResponse.json({ error: "Something went wrong" }, { status });
  res.headers.set("X-Content-Type-Options", "nosniff");
  return res;
}

async function verifyOwner(id: string, req: NextRequest) {
  const token = req.cookies.get(`qt_${id}`)?.value;
  if (!token) return false;

  const { data } = await supabaseServer
    .from("questions")
    .select("question_token")
    .eq("id", id)
    .single();

  return data?.question_token === token;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const isOwner = await verifyOwner(id, req);
    if (!isOwner) {
      return errorResponse(403);
    }

    const body = await req.json();
    const content = String(body.content ?? "").trim();

    if (content.length < 5 || content.length > 500) {
      return errorResponse(400);
    }

    if (HTML_TAG_REGEX.test(content)) {
      return errorResponse(400);
    }

    const { error } = await supabaseServer
      .from("questions")
      .update({ content })
      .eq("id", id);

    if (error) {
      return errorResponse(500);
    }

    const res = NextResponse.json({ id, content }, { status: 200 });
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

    const isOwner = await verifyOwner(id, req);
    if (!isOwner) {
      return errorResponse(403);
    }

    const { error } = await supabaseServer
      .from("questions")
      .delete()
      .eq("id", id);

    if (error) {
      return errorResponse(500);
    }

    const res = NextResponse.json({ id }, { status: 200 });
    res.cookies.delete(`qt_${id}`);
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  } catch {
    return errorResponse(500);
  }
}