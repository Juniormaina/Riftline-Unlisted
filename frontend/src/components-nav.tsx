import Link from "next/link";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="font-semibold">Riftline Unlisted</Link>
          <nav className="flex gap-4 text-sm">
            <Link className="hover:underline" href="/companies">Companies</Link>
            <Link className="hover:underline" href="/registry">Registry</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}

const TONE: Record<string, string> = {
  Verified: "bg-emerald-100 text-emerald-800",
  "Needs evidence": "bg-amber-100 text-amber-800",
  "Below threshold": "bg-zinc-200 text-zinc-700",
  Excluded: "bg-red-100 text-red-800",
};

export function StatusPill({ status }: { status: string }) {
  return <span className={`rounded-full px-2 py-1 text-xs font-semibold ${TONE[status] ?? TONE["Below threshold"]}`}>{status}</span>;
}
