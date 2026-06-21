export default function Loading() {
  return (
    <main className="min-h-[100dvh] px-6 py-16" style={{ backgroundColor: "var(--color-canvas)" }}>
      <div className="mx-auto max-w-[640px] animate-pulse">
        <div className="text-center">
          <div
            className="mx-auto h-9 w-48 rounded-full"
            style={{ backgroundColor: "var(--color-canvas-parchment)" }}
          />
          <div
            className="mx-auto mt-3 h-5 w-64 rounded-full"
            style={{ backgroundColor: "var(--color-canvas-parchment)" }}
          />
        </div>

        <div
          className="mt-10 h-24 w-full rounded-[18px]"
          style={{ backgroundColor: "var(--color-canvas-parchment)" }}
        />

        <div className="mt-12 flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 w-full rounded-[18px]"
              style={{ backgroundColor: "var(--color-canvas-parchment)" }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}