"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

const SLUG_REGEX = /^[a-zA-Z0-9-]{1,30}$/;

export default function HomePage() {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const trimmed = slug.trim();

    if (!SLUG_REGEX.test(trimmed)) {
      setError("Slug cuma boleh huruf, angka, dan tanda hubung. Maks 30 karakter.");
      return;
    }

    router.push(`/board/${trimmed}`);
  }

  return (
    <main>
      {/* Hero */}
      <section className="min-h-[100dvh] flex flex-col items-center justify-center text-center px-6"
        style={{ backgroundColor: "var(--color-canvas)", color: "var(--color-ink)" }}
      >
        <h1
          className="max-w-2xl text-[28px] sm:text-[34px] lg:text-[56px] font-semibold leading-[1.07] tracking-[-0.28px]"
        >
          Satu board. Tanya apa aja. Tanpa nama.
        </h1>

        <p
          className="mt-6 max-w-md text-[17px] leading-[1.47] tracking-[-0.374px]"
          style={{ color: "var(--color-ink-muted-80)" }}
        >
          Buat board kamu, bagikan link-nya, dan biarkan siapa saja bertanya
          tanpa perlu login dan aman terjaga
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 flex w-full max-w-md flex-col items-center gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setError("");
            }}
            placeholder="nama-board-kamu"
            maxLength={30}
            className="h-11 w-full rounded-full border px-5 text-[17px] outline-none"
            style={{
              backgroundColor: "var(--color-canvas)",
              borderColor: "var(--color-hairline)",
              color: "var(--color-ink)",
            }}
          />
          <button
            type="submit"
            className="h-11 w-full shrink-0 rounded-full px-6 text-[17px] font-normal text-white transition-transform active:scale-95 sm:w-auto"
            style={{ backgroundColor: "var(--color-primary)" }}
          >
            Buat Board Kamu
          </button>
        </form>

        {error && (
          <p
            className="mt-3 text-[14px]"
            style={{ color: "var(--color-ink-muted-48)" }}
          >
            {error}
          </p>
        )}
      </section>

      {/* Cara Kerja */}
      <section
        className="px-6 py-20"
        style={{ backgroundColor: "var(--color-canvas-parchment)" }}
      >
        <div className="mx-auto max-w-[980px]">
          <h2
            className="text-center text-[28px] sm:text-[34px] font-semibold leading-[1.1] tracking-[-0.374px]"
            style={{ color: "var(--color-ink)" }}
          >
            Cara Kerja
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            <div>
              <p
                className="text-[14px] font-semibold"
                style={{ color: "var(--color-primary)" }}
              >
                Langkah 1
              </p>
              <h3
                className="mt-2 text-[21px] font-semibold leading-[1.19] tracking-[0.231px]"
                style={{ color: "var(--color-ink)" }}
              >
                Buat board
              </h3>
              <p
                className="mt-2 text-[17px] leading-[1.47] tracking-[-0.374px]"
                style={{ color: "var(--color-ink-muted-80)" }}
              >
                Isi slug unik, board kamu langsung siap dipakai. Tidak perlu
                akun atau login.
              </p>
            </div>

            <div>
              <p
                className="text-[14px] font-semibold"
                style={{ color: "var(--color-primary)" }}
              >
                Langkah 2
              </p>
              <h3
                className="mt-2 text-[21px] font-semibold leading-[1.19] tracking-[0.231px]"
                style={{ color: "var(--color-ink)" }}
              >
                Bagikan link
              </h3>
              <p
                className="mt-2 text-[17px] leading-[1.47] tracking-[-0.374px]"
                style={{ color: "var(--color-ink-muted-80)" }}
              >
                Kirim link board ke siapa saja. Mereka bisa kirim pertanyaan
                tanpa membuat akun.
              </p>
            </div>

            <div>
              <p
                className="text-[14px] font-semibold"
                style={{ color: "var(--color-primary)" }}
              >
                Langkah 3
              </p>
              <h3
                className="mt-2 text-[21px] font-semibold leading-[1.19] tracking-[0.231px]"
                style={{ color: "var(--color-ink)" }}
              >
                Jawab langsung
              </h3>
              <p
                className="mt-2 text-[17px] leading-[1.47] tracking-[-0.374px]"
                style={{ color: "var(--color-ink-muted-80)" }}
              >
                Balas pertanyaan dari halaman yang sama. Semua update
                real-time di semua device.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer
        className="px-6 py-16 text-center"
        style={{ backgroundColor: "var(--color-canvas-parchment)" }}
      >
        <h2
          className="text-[28px] sm:text-[34px] font-semibold leading-[1.1] tracking-[-0.374px]"
          style={{ color: "var(--color-ink)" }}
        >
          Siap menerima pertanyaan?
        </h2>

        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            document
              .querySelector("input")
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
          }}
          className="mt-6 inline-block rounded-full px-6 py-3 text-[17px] text-white transition-transform active:scale-95"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          Buat Board Kamu
        </a>

        <p
          className="mt-10 text-[12px]"
          style={{ color: "var(--color-ink-muted-48)" }}
        >
          AnonBoard — anonymous Q&A board.
        </p>
      </footer>
    </main>
  );
}