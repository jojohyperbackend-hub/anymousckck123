import Link from "next/link";
import { supabaseServer } from "@/lib/supabase-server";

type Question = {
  id: string;
  board_slug: string;
  content: string;
  answer: string | null;
  upvotes: number;
  created_at: string;
};

export default async function ViewersPage() {
  const { data } = await supabaseServer
    .from("questions")
    .select("id, board_slug, content, answer, upvotes, created_at")
    .order("board_slug", { ascending: true })
    .order("upvotes", { ascending: false });

  const questions: Question[] = data ?? [];

  const boards = questions.reduce<Record<string, Question[]>>((acc, q) => {
    acc[q.board_slug] = acc[q.board_slug] ?? [];
    acc[q.board_slug].push(q);
    return acc;
  }, {});

  const slugs = Object.keys(boards);

  return (
    <main className="min-h-[100dvh] px-6 py-16" style={{ backgroundColor: "var(--color-canvas)" }}>
      <div className="mx-auto max-w-[760px]">
        <header className="text-center">
          <h1
            className="text-[28px] sm:text-[34px] font-semibold leading-[1.1] tracking-[-0.374px]"
            style={{ color: "var(--color-ink)" }}
          >
            Semua Board
          </h1>
          <p
            className="mt-2 text-[17px] leading-[1.47] tracking-[-0.374px]"
            style={{ color: "var(--color-ink-muted-80)" }}
          >
            Showcase publik semua pertanyaan dan jawaban di AnonBoard.
          </p>
        </header>

        {slugs.length === 0 && (
          <p
            className="mt-16 text-center text-[17px]"
            style={{ color: "var(--color-ink-muted-48)" }}
          >
            Belum ada board.
          </p>
        )}

        <div className="mt-12 flex flex-col gap-12">
          {slugs.map((slug) => (
            <section key={slug}>
              <div className="flex items-center justify-between">
                <h2
                  className="text-[21px] font-semibold leading-[1.19] tracking-[0.231px]"
                  style={{ color: "var(--color-ink)" }}
                >
                  {slug}
                </h2>
                <Link
                  href={`/board/${slug}`}
                  className="text-[14px]"
                  style={{ color: "var(--color-primary)" }}
                >
                  Buka board →
                </Link>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                {boards[slug].map((q) => (
                  <div
                    key={q.id}
                    className="rounded-[18px] p-5"
                    style={{
                      backgroundColor: "var(--color-canvas)",
                      border: "1px solid var(--color-hairline)",
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-semibold"
                        style={{
                          backgroundColor: "var(--color-surface-chip-translucent)",
                          color: "var(--color-ink)",
                        }}
                      >
                        {q.upvotes}
                      </span>
                      <p
                        className="text-[17px] leading-[1.47] tracking-[-0.374px]"
                        style={{ color: "var(--color-ink)" }}
                      >
                        {q.content}
                      </p>
                    </div>

                    {q.answer ? (
                      <div
                        className="mt-3 ml-11 rounded-[11px] p-4"
                        style={{ backgroundColor: "var(--color-canvas-parchment)" }}
                      >
                        <p
                          className="text-[14px] font-semibold"
                          style={{ color: "var(--color-primary)" }}
                        >
                          Jawaban
                        </p>
                        <p
                          className="mt-1 text-[17px] leading-[1.47] tracking-[-0.374px]"
                          style={{ color: "var(--color-ink)" }}
                        >
                          {q.answer}
                        </p>
                      </div>
                    ) : (
                      <p
                        className="mt-3 ml-11 text-[14px]"
                        style={{ color: "var(--color-ink-muted-48)" }}
                      >
                        Belum dijawab.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}