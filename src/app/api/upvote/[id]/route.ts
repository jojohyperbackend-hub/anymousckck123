import { NextRequest, NextResponse } from "next/server";
import {
  hasVoted,
  markVoted,
  unmarkVoted,
  incrementUpvoteBuffer,
  decrementUpvoteBuffer,
} from "@/hooks/redis";

const VOTE_WINDOW_SECONDS = 600;

function errorResponse(status: number) {
  const res = NextResponse.json({ error: "Something went wrong" }, { status });
  res.headers.set("X-Content-Type-Options", "nosniff");
  return res;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ip = req.headers.get("x-forwarded-for") ?? "unknown";

    const alreadyVoted = await hasVoted(id, ip);
    if (alreadyVoted) {
      return errorResponse(429);
    }

    await markVoted(id, ip, VOTE_WINDOW_SECONDS);
    await incrementUpvoteBuffer(id);

    const res = NextResponse.json({ id }, { status: 201 });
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

    const alreadyVoted = await hasVoted(id, ip);
    if (!alreadyVoted) {
      return errorResponse(400);
    }

    await unmarkVoted(id, ip);
    await decrementUpvoteBuffer(id);

    const res = NextResponse.json({ id }, { status: 200 });
    res.headers.set("X-Content-Type-Options", "nosniff");
    return res;
  } catch {
    return errorResponse(500);
  }
}