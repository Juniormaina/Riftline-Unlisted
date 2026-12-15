import { fetchCompany } from "@/lib/api";
import { Shell, StatusPill } from "@/components-nav";

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const c = await fetchCompany((await params).id);
  return (
    <Shell>
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">{c.company_name}</h1>
        <StatusPill status={c.status} />
      </div>
      <p className="mt-2 text-sm text-zinc-600">{c.sector} · {c.country}</p>
      {c.open_items?.length > 0 && (
        <section className="mt-6 rounded-xl border bg-white p-4">
          <h2 className="font-semibold">Open items</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-zinc-700">{c.open_items.map((x: string) => <li key={x}>{x}</li>)}</ul>
        </section>
      )}
      <section className="mt-6 rounded-xl border bg-white p-4">
        <h2 className="font-semibold">Dossier</h2>
        <pre className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-800">{c.dossier_markdown}</pre>
      </section>
    </Shell>
  );
}
