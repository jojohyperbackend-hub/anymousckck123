"use client";

import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useBoard, Question } from "@/hooks/useBoard";

/* ----------------------------- Schemas ----------------------------- */

const questionSchema = z.object({
  content: z
    .string()
    .trim()
    .min(5, "Pertanyaan minimal 5 karakter.")
    .max(500, "Pertanyaan maksimal 500 karakter."),
});
type QuestionForm = z.infer<typeof questionSchema>;

const editSchema = z.object({
  content: z.string().trim().min(5, "Minimal 5 karakter.").max(500, "Maksimal 500 karakter."),
});
type EditForm = z.infer<typeof editSchema>;

const answerSchema = z.object({
  answer: z.string().trim().min(1, "Jawaban tidak boleh kosong.").max(1000, "Maksimal 1000 karakter."),
});
type AnswerForm = z.infer<typeof answerSchema>;

/* ------------------------- Truncated text -------------------------- */

const TRUNCATE_LENGTH = 280;

function TruncatedText({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > TRUNCATE_LENGTH;
  const shown = expanded || !isLong ? text : text.slice(0, TRUNCATE_LENGTH).trimEnd() + "…";

  return (
    <div>
      <p className={`break-words whitespace-pre-wrap ${className ?? ""}`} style={style}>
        {shown}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 text-[13px] font-medium underline"
          style={{ color: "var(--color-primary)" }}
        >
          {expanded ? "Lihat lebih sedikit" : "Lihat selengkapnya"}
        </button>
      )}
    </div>
  );
}

/* ------------------------------ Board ------------------------------ */

export default function BoardClient({
  slug,
  initialQuestions,
  isOwner,
}: {
  slug: string;
  initialQuestions: Question[];
  isOwner: boolean;
}) {
  const { questions, votedIds, toggleUpvote } = useBoard(slug, initialQuestions);
  const [ownedQuestionIds, setOwnedQuestionIds] = useState<Set<string>>(new Set());
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<QuestionForm>({
    resolver: zodResolver(questionSchema),
    defaultValues: { content: "" },
  });

  const contentValue = watch("content") ?? "";

  async function onSubmitQuestion(values: QuestionForm) {
    setSubmitError("");
    try {
      const res = await fetch("/api/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ board_slug: slug, content: values.content }),
      });

      if (!res.ok) {
        setSubmitError("Something went wrong");
        return;
      }

      const data = await res.json();
      setOwnedQuestionIds((prev) => new Set(prev).add(data.id));
      reset();
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 2000);
    } catch {
      setSubmitError("Something went wrong");
    }
  }

  async function handleClaimOwner() {
    try {
      await fetch(`/api/board/${slug}/claim`, { method: "POST" });
      window.location.reload();
    } catch {
      // silent fail, owner bisa coba lagi
    }
  }

  return (
    <main
      className="min-h-[100dvh] px-4 py-10 sm:px-6 sm:py-16"
      style={{ backgroundColor: "var(--color-canvas)" }}
    >
      <div className="mx-auto w-full max-w-[640px]">
        <header className="text-center">
          <h1
            className="text-[28px] font-semibold leading-[1.1] tracking-[-0.374px] break-words sm:text-[34px]"
            style={{ color: "var(--color-ink)" }}
          >
            {slug}
          </h1>
          <p
            className="mt-2 text-[15px] leading-[1.47] tracking-[-0.374px] sm:text-[17px]"
            style={{ color: "var(--color-ink-muted-80)" }}
          >
            Kirim pertanyaan tanpa nama.
          </p>

          {!isOwner && (
            <button
              onClick={handleClaimOwner}
              className="mt-4 text-[13px] underline transition-opacity hover:opacity-70 sm:text-[14px]"
              style={{ color: "var(--color-primary)" }}
            >
              Saya pemilik board ini
            </button>
          )}
        </header>

        {/* Form kirim pertanyaan */}
        <form
          onSubmit={handleSubmit(onSubmitQuestion)}
          className="mt-8 rounded-[22px] p-4 shadow-sm transition-shadow sm:mt-10 sm:p-5"
          style={{
            backgroundColor: "var(--color-canvas)",
            border: "1px solid var(--color-hairline)",
          }}
        >
          <textarea
            {...register("content")}
            placeholder="Tulis pertanyaan kamu..."
            rows={3}
            className="w-full resize-none rounded-[16px] border px-4 py-3 text-[16px] outline-none transition-colors focus:ring-2 sm:px-5 sm:py-4 sm:text-[17px]"
            style={{
              backgroundColor: "var(--color-canvas)",
              borderColor: errors.content ? "#e0584f" : "var(--color-hairline)",
              color: "var(--color-ink)",
            }}
          />

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span
              className="text-[12px]"
              style={{
                color: contentValue.length > 500 ? "#e0584f" : "var(--color-ink-muted-48)",
              }}
            >
              {contentValue.length} / 500 karakter
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full px-6 py-3 text-[16px] font-medium text-white transition-all active:scale-95 disabled:opacity-50 sm:w-auto sm:text-[17px]"
              style={{ backgroundColor: "var(--color-primary)" }}
            >
              {isSubmitting ? "Mengirim..." : submitted ? "Terkirim ✓" : "Kirim"}
            </button>
          </div>

          {(errors.content || submitError) && (
            <p className="mt-2 text-[13px] sm:text-[14px]" style={{ color: "#e0584f" }}>
              {errors.content?.message ?? submitError}
            </p>
          )}
        </form>

        {/* List pertanyaan */}
        <div className="mt-10 flex flex-col gap-4 sm:mt-12">
          {questions.length === 0 && (
            <p
              className="text-center text-[15px] sm:text-[17px]"
              style={{ color: "var(--color-ink-muted-48)" }}
            >
              Belum ada pertanyaan. Jadi yang pertama.
            </p>
          )}

          {questions.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              isVoted={votedIds.has(q.id)}
              onToggleUpvote={() => toggleUpvote(q.id)}
              isQuestionOwner={ownedQuestionIds.has(q.id)}
              isBoardOwner={isOwner}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

/* --------------------------- Question card --------------------------- */

function QuestionCard({
  question,
  isVoted,
  onToggleUpvote,
  isQuestionOwner,
  isBoardOwner,
}: {
  question: Question;
  isVoted: boolean;
  onToggleUpvote: () => void;
  isQuestionOwner: boolean;
  isBoardOwner: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [answering, setAnswering] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const editForm = useForm<EditForm>({
    resolver: zodResolver(editSchema),
    defaultValues: { content: question.content },
  });

  const answerForm = useForm<AnswerForm>({
    resolver: zodResolver(answerSchema),
    defaultValues: { answer: question.answer ?? "" },
  });

  const [localAnswer, setLocalAnswer] = useState(question.answer ?? "");
  const [localContent, setLocalContent] = useState(question.content);

  const cardBorderColor = useMemo(
    () => (isVoted ? "var(--color-primary)" : "var(--color-hairline)"),
    [isVoted]
  );

  async function onEditSubmit(values: EditForm) {
    await fetch(`/api/question/${question.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: values.content }),
    });
    setLocalContent(values.content);
    setEditing(false);
  }

  async function handleDeleteQuestion() {
    await fetch(`/api/question/${question.id}`, { method: "DELETE" });
    setDeleted(true);
  }

  async function onAnswerSubmit(values: AnswerForm) {
    const method = localAnswer ? "PATCH" : "POST";
    await fetch(`/api/answer/${question.id}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer: values.answer }),
    });
    setLocalAnswer(values.answer);
    setAnswering(false);
  }

  async function handleDeleteAnswer() {
    await fetch(`/api/answer/${question.id}`, { method: "DELETE" });
    setLocalAnswer("");
    answerForm.reset({ answer: "" });
  }

  if (deleted) return null;

  return (
    <div
      className="rounded-[18px] p-4 transition-colors sm:p-6"
      style={{
        backgroundColor: "var(--color-canvas)",
        border: `1px solid ${cardBorderColor}`,
      }}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <button
          onClick={onToggleUpvote}
          className="flex h-10 w-10 flex-shrink-0 flex-col items-center justify-center rounded-full text-[11px] font-semibold transition-transform active:scale-95 sm:h-11 sm:w-11 sm:text-[12px]"
          style={{
            backgroundColor: isVoted ? "var(--color-primary)" : "var(--color-surface-chip-translucent)",
            color: isVoted ? "var(--color-on-primary)" : "var(--color-ink)",
          }}
        >
          <span>▲</span>
          <span>{question.upvotes}</span>
        </button>

        <div className="min-w-0 flex-1">
          {editing ? (
            <form onSubmit={editForm.handleSubmit(onEditSubmit)}>
              <textarea
                {...editForm.register("content")}
                rows={2}
                className="w-full resize-none rounded-[11px] border px-3 py-2 text-[15px] outline-none focus:ring-2 sm:text-[17px]"
                style={{
                  borderColor: editForm.formState.errors.content ? "#e0584f" : "var(--color-hairline)",
                  color: "var(--color-ink)",
                }}
              />
              {editForm.formState.errors.content && (
                <p className="mt-1 text-[12px]" style={{ color: "#e0584f" }}>
                  {editForm.formState.errors.content.message}
                </p>
              )}
              <div className="mt-2 flex gap-3">
                <button
                  type="submit"
                  disabled={editForm.formState.isSubmitting}
                  className="text-[13px] font-medium sm:text-[14px]"
                  style={{ color: "var(--color-primary)" }}
                >
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    editForm.reset({ content: localContent });
                  }}
                  className="text-[13px] sm:text-[14px]"
                  style={{ color: "var(--color-ink-muted-48)" }}
                >
                  Batal
                </button>
              </div>
            </form>
          ) : (
            <TruncatedText
              text={localContent}
              className="text-[15px] leading-[1.47] tracking-[-0.374px] sm:text-[17px]"
              style={{ color: "var(--color-ink)" }}
            />
          )}

          {(isQuestionOwner || isBoardOwner) && !editing && (
            <div className="mt-2 flex gap-3">
              {isQuestionOwner && (
                <button
                  onClick={() => setEditing(true)}
                  className="text-[12px] transition-opacity hover:opacity-70"
                  style={{ color: "var(--color-ink-muted-48)" }}
                >
                  Edit
                </button>
              )}
              <button
                onClick={handleDeleteQuestion}
                className="text-[12px] transition-opacity hover:opacity-70"
                style={{ color: "var(--color-ink-muted-48)" }}
              >
                Hapus
              </button>
            </div>
          )}

          {/* Jawaban */}
          {localAnswer && !answering && (
            <div
              className="mt-4 rounded-[14px] p-3 sm:p-4"
              style={{ backgroundColor: "var(--color-canvas-parchment)" }}
            >
              <p className="text-[13px] font-semibold sm:text-[14px]" style={{ color: "var(--color-primary)" }}>
                Jawaban
              </p>
              <div className="mt-1">
                <TruncatedText
                  text={localAnswer}
                  className="text-[15px] leading-[1.47] tracking-[-0.374px] sm:text-[17px]"
                  style={{ color: "var(--color-ink)" }}
                />
              </div>

              {isBoardOwner && (
                <div className="mt-2 flex gap-3">
                  <button
                    onClick={() => setAnswering(true)}
                    className="text-[12px] transition-opacity hover:opacity-70"
                    style={{ color: "var(--color-ink-muted-48)" }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleDeleteAnswer}
                    className="text-[12px] transition-opacity hover:opacity-70"
                    style={{ color: "var(--color-ink-muted-48)" }}
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>
          )}

          {isBoardOwner && (!localAnswer || answering) && (
            <form onSubmit={answerForm.handleSubmit(onAnswerSubmit)} className="mt-4">
              <textarea
                {...answerForm.register("answer")}
                placeholder="Tulis jawaban..."
                rows={2}
                className="w-full resize-none rounded-[11px] border px-3 py-2 text-[15px] outline-none focus:ring-2 sm:text-[17px]"
                style={{
                  borderColor: answerForm.formState.errors.answer ? "#e0584f" : "var(--color-hairline)",
                  color: "var(--color-ink)",
                }}
              />
              {answerForm.formState.errors.answer && (
                <p className="mt-1 text-[12px]" style={{ color: "#e0584f" }}>
                  {answerForm.formState.errors.answer.message}
                </p>
              )}
              <div className="mt-2 flex gap-3">
                <button
                  type="submit"
                  disabled={answerForm.formState.isSubmitting}
                  className="text-[13px] font-medium sm:text-[14px]"
                  style={{ color: "var(--color-primary)" }}
                >
                  Jawab
                </button>
                {answering && (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswering(false);
                      answerForm.reset({ answer: localAnswer });
                    }}
                    className="text-[13px] sm:text-[14px]"
                    style={{ color: "var(--color-ink-muted-48)" }}
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}