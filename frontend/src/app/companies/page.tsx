import Link from "next/link";
import { fetchCompanies } from "@/lib/api";
import { Shell, StatusPill } from "@/components-nav";

export default async function CompaniesPage() {
  const { items } = await fetchCompanies();
  return (
    <Shell>
      <h1 className="text-2xl font-semibold">Companies</h1>
      {items.length === 0 && <p className="mt-6 text-sm text-zinc-600">No leads yet. Add rows to data/raw/leads.csv and run the pipeline.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {items.map((c) => (
          <Link key={c.id} href={`/companies/${encodeURIComponent(c.id)}`} className="rounded-xl border bg-white p-4 hover:bg-zinc-50">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{c.company_name}</div>
                <div className="mt-1 text-sm text-zinc-600">{c.sector} · {c.country}</div>
              </div>
              <div className="text-right">
                <StatusPill status={c.status} />
                {c.status === "Verified" && <div className="mt-1 text-sm font-semibold">{c.score}/100</div>}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Shell>
  );
}
