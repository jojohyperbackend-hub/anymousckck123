"use client";

import { useEffect, useState, useCallback } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export type Question = {
  id: string;
  board_slug: string;
  content: string;
  answer: string | null;
  upvotes: number;
  created_at: string;
};

export function useBoard(slug: string, initialQuestions: Question[]) {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const channel = supabaseBrowser
      .channel(`board:${slug}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "questions", filter: `board_slug=eq.${slug}` },
        (payload) => {
          setQuestions((prev) => [...prev, payload.new as Question]);
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "questions", filter: `board_slug=eq.${slug}` },
        (payload) => {
          const updated = payload.new as Question;
          setQuestions((prev) =>
            prev.map((q) => (q.id === updated.id ? updated : q))
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "questions", filter: `board_slug=eq.${slug}` },
        (payload) => {
          const deletedId = (payload.old as Question).id;
          setQuestions((prev) => prev.filter((q) => q.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      supabaseBrowser.removeChannel(channel);
    };
  }, [slug]);

  const toggleUpvote = useCallback(
    async (id: string) => {
      const isVoted = votedIds.has(id);

      // optimistic update
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === id ? { ...q, upvotes: q.upvotes + (isVoted ? -1 : 1) } : q
        )
      );
      setVotedIds((prev) => {
        const next = new Set(prev);
        isVoted ? next.delete(id) : next.add(id);
        return next;
      });

      try {
        const res = await fetch(`/api/upvote/${id}`, {
          method: isVoted ? "DELETE" : "POST",
        });

        if (!res.ok) {
          // revert kalau request gagal
          setQuestions((prev) =>
            prev.map((q) =>
              q.id === id ? { ...q, upvotes: q.upvotes + (isVoted ? 1 : -1) } : q
            )
          );
          setVotedIds((prev) => {
            const next = new Set(prev);
            isVoted ? next.add(id) : next.delete(id);
            return next;
          });
        }
      } catch {
        setQuestions((prev) =>
          prev.map((q) =>
            q.id === id ? { ...q, upvotes: q.upvotes + (isVoted ? 1 : -1) } : q
          )
        );
        setVotedIds((prev) => {
          const next = new Set(prev);
          isVoted ? next.add(id) : next.delete(id);
          return next;
        });
      }
    },
    [votedIds]
  );

  const sortedQuestions = [...questions].sort((a, b) => b.upvotes - a.upvotes);

  return { questions: sortedQuestions, votedIds, toggleUpvote };
}