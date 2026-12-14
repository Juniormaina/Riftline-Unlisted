export default function PipelineRunPage() {
  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="mx-auto max-w-3xl rounded-xl border bg-white p-6">
        <h1 className="text-2xl font-semibold">Pipeline run</h1>
        <p className="mt-2 text-sm text-zinc-600">Run <code>npm run pipeline</code>, or call the backend endpoint with your admin key.</p>
      </div>
    </div>
  );
}

