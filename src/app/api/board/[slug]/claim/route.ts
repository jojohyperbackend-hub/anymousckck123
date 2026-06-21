import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";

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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const secret = hashBoardSecret(slug);

    const res = NextResponse.json({ claimed: true }, { status: 200 });
    res.cookies.set("board_secret", secret, {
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