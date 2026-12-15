import { fetchRegistry } from "@/lib/api";
import { Shell } from "@/components-nav";

export default async function RegistryPage() {
  const { items } = await fetchRegistry();
  return (
    <Shell>
      <h1 className="text-2xl font-semibold">Registry</h1>
      <p className="mt-2 text-sm text-zinc-600">Verified companies and the SHA-256 hash of each dossier, so a document can be checked against what was verified.</p>
      <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
            <tr><th className="px-4 py-3">Company</th><th className="px-4 py-3">Country</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Dossier hash</th></tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-4 py-3 font-medium">{r.company_name}</td>
                <td className="px-4 py-3 text-zinc-600">{r.country}</td>
                <td className="px-4 py-3">{r.score}</td>
                <td className="px-4 py-3 font-mono text-xs text-zinc-500">{r.dossier_hash.slice(0, 16)}…</td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <div className="p-4 text-sm text-zinc-600">No verified companies yet.</div>}
      </div>
    </Shell>
  );
}
