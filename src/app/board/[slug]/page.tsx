import { cookies } from "next/headers";
import { createHash } from "crypto";
import { supabaseServer } from "@/lib/supabase-server";
import BoardClient from "./BoardClient";

function hashBoardSecret(slug: string) {
  return createHash("sha256")
    .update(slug + process.env.BOARD_SECRET_SALT)
    .digest("hex");
}

export default async function BoardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data } = await supabaseServer
    .from("questions")
    .select("id, board_slug, content, answer, upvotes, created_at")
    .eq("board_slug", slug)
    .order("upvotes", { ascending: false });

  const cookieStore = await cookies();
  const boardSecret = cookieStore.get("board_secret")?.value;
  const isOwner = boardSecret === hashBoardSecret(slug);

  return (
    <BoardClient
      slug={slug}
      initialQuestions={data ?? []}
      isOwner={isOwner}
    />
  );
}