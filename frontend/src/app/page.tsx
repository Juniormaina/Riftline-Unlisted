import Link from "next/link";
import { fetchCompanies, fetchRegistry } from "@/lib/api";
import { Shell } from "@/components-nav";

export default async function Home() {
  const [{ items }, { items: registry }] = await Promise.all([fetchCompanies(), fetchRegistry()]);
  const countries = new Set(registry.map((r) => r.country)).size;
  const stats = [
    ["Leads tracked", items.length],
    ["Verified", registry.length],
    ["Countries covered", countries],
  ];

  return (
    <Shell>
      <h1 className="text-2xl font-semibold">Verified intelligence on unlisted African businesses</h1>
      <p className="mt-2 max-w-2xl text-sm text-zinc-600">
        Every company here is independent of public markets, multinationals and PE or venture capital, and every claim links to a source.
      </p>
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(([label, n]) => (
          <div key={label as string} className="rounded-xl border bg-white p-4">
            <div className="text-sm text-zinc-600">{label}</div>
            <div className="mt-2 text-3xl font-semibold">{n}</div>
          </div>
        ))}
      </section>
      <div className="mt-8 flex gap-3">
        <Link className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800" href="/companies">Browse companies</Link>
        <Link className="rounded-full border bg-white px-4 py-2 text-sm hover:bg-zinc-50" href="/registry">View registry</Link>
      </div>
    </Shell>
  );
}
