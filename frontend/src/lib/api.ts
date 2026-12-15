export type Company = {
  id: string;
  company_name: string;
  country: string;
  phase: number | null;
  sector: string;
  status: "Verified" | "Needs evidence" | "Below threshold" | "Excluded";
  tier: string;
  score: number;
};

export type RegistryItem = {
  id: string;
  company_name: string;
  country: string;
  sector: string;
  score: number;
  tier: string;
  dossier_hash: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

export const fetchCompanies = () => getJson<{ items: Company[] }>("/api/companies");
export const fetchRegistry = () => getJson<{ items: RegistryItem[] }>("/api/registry");
export const fetchCompany = (id: string) => getJson<any>(`/api/companies/${encodeURIComponent(id)}`);
